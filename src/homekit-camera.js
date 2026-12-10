'use strict';

const { spawn } = require('child_process');
const dgram    = require('dgram');
const fs       = require('fs');
const net      = require('net');
const os       = require('os');
const path     = require('path');
const { once } = require('events');
const {
  CameraController,
  Characteristic,
  SRTPCryptoSuites,
  H264Profile,
  H264Level,
  StreamRequestTypes,
  AudioStreamingCodecType,
  AudioStreamingSamplerate,
  VideoCodecType,
  MediaContainerType,
  AudioRecordingCodecType,
  AudioRecordingSamplerate,
} = require('hap-nodejs');
const { RTSPBackchannel } = require('./rtsp-backchannel');
const cameraLog = require('./camera-log');

// Per-camera, not a shared constant: twoWayAudio only applies to cameras
// that opt in (config.cameras[].twoWayAudio), and hap-nodejs reads it at
// CameraController construction time to decide whether to also add the
// Speaker service (see CameraController.js: `if (streamingOptions.audio.
// twoWayAudio) { this.speakerService = ... }`).
function buildStreamingOptions(twoWayAudio) {
  return {
    supportedCryptoSuites: [SRTPCryptoSuites.AES_CM_128_HMAC_SHA1_80],
    video: {
      resolutions: [
        [1920, 1080, 30],
        [1280,  720, 30],
        [ 640,  360, 30],
        [ 480,  270, 30],
        [ 320,  240, 15],
      ],
      codec: {
        profiles: [H264Profile.BASELINE, H264Profile.MAIN, H264Profile.HIGH],
        levels:   [H264Level.LEVEL3_1,   H264Level.LEVEL3_2, H264Level.LEVEL4_0],
      },
    },
    // Opus, not AAC-ELD — this ffmpeg build has libopus but not libfdk_aac
    // (AAC-ELD needs the latter; plain ffmpeg AAC doesn't support the ELD
    // profile HomeKit requires). hap-nodejs's own comment confirms iOS
    // currently only accepts these two codecs.
    audio: {
      twoWayAudio,
      codecs: [
        { type: AudioStreamingCodecType.OPUS, samplerate: [AudioStreamingSamplerate.KHZ_16, AudioStreamingSamplerate.KHZ_24] },
      ],
    },
  };
}

// HomeKit Secure Video recording options. AAC_LC only (not AAC_ELD) —
// ELD needs libfdk_aac, a non-free codec this ffmpeg build doesn't have
// (see buildStreamingOptions's comment); AAC_LC works fine with ffmpeg's
// built-in `aac` encoder, portable across every box LSH runs on.
// No true prebuffer: prebufferLength is set to HAP's required minimum but
// _startRecordingStream() only starts pulling video once HomeKit actually
// requests the stream (on a motion trigger), same as hap-nodejs's own
// reference camera example — a recording just starts a beat later than a
// camera with a real continuous ring-buffer would, rather than including
// the few seconds before motion was detected.
const HKSV_CLOSE_REASON = {
  0: 'normal', 1: 'not allowed', 2: 'busy', 3: 'cancelled', 4: 'unsupported',
  5: 'unexpected failure', 6: 'timeout', 7: 'bad data', 8: 'protocol error', 9: 'invalid configuration',
};

function buildRecordingOptions() {
  return {
    prebufferLength: 4000,
    mediaContainerConfiguration: {
      type: MediaContainerType.FRAGMENTED_MP4,
      fragmentLength: 4000,
    },
    video: {
      type: VideoCodecType.H264,
      parameters: {
        profiles: [H264Profile.HIGH, H264Profile.MAIN],
        levels: [H264Level.LEVEL4_0],
      },
      resolutions: [
        [1920, 1080, 30],
        [1280,  720, 30],
        [ 640,  360, 30],
        [ 480,  270, 30],
        [ 320,  240, 15],
      ],
    },
    audio: {
      codecs: {
        type: AudioRecordingCodecType.AAC_LC,
        audioChannels: 1,
        samplerate: [AudioRecordingSamplerate.KHZ_24, AudioRecordingSamplerate.KHZ_48],
      },
    },
  };
}

const AUDIO_SAMPLERATE_KHZ = {
  [AudioRecordingSamplerate.KHZ_8]:    '8',
  [AudioRecordingSamplerate.KHZ_16]:   '16',
  [AudioRecordingSamplerate.KHZ_24]:   '24',
  [AudioRecordingSamplerate.KHZ_32]:   '32',
  [AudioRecordingSamplerate.KHZ_44_1]: '44.1',
  [AudioRecordingSamplerate.KHZ_48]:   '48',
};

const H264_LEVEL_NAME = {
  [H264Level.LEVEL3_1]: '3.1',
  [H264Level.LEVEL3_2]: '3.2',
  [H264Level.LEVEL4_0]: '4.0',
};
const H264_PROFILE_NAME = {
  [H264Profile.BASELINE]: 'baseline',
  [H264Profile.MAIN]:     'main',
  [H264Profile.HIGH]:     'high',
};

// Speaks the minimal framing hap-nodejs's own camera example uses to pull
// fragmented-mp4 boxes out of ffmpeg: ffmpeg writes plain MP4 muxer output
// (not HTTP, not RTP) to a TCP socket we listen on, and this reads it back
// out as discrete `{header, type, length, data}` boxes (moov/moof/mdat/...).
// There's no ffmpeg flag to emit fMP4 boxes directly to stdout with framing
// HAP can consume, so a loopback TCP socket is the standard technique every
// HAP-NodeJS-based HKSV bridge (including hap-nodejs's own example) uses.
class MP4StreamingServer {
  constructor(ffmpegPath, args) {
    this.destroyed = false;
    this.connectPromise = new Promise((resolve) => { this._connectResolve = resolve; });
    this.server = net.createServer((socket) => {
      this.server.close();
      this.socket = socket;
      this._connectResolve();
    });
    this.ffmpegPath = ffmpegPath;
    this.args = args;
  }

  async start() {
    const listening = once(this.server, 'listening');
    this.server.listen();
    await listening;
    if (this.destroyed) return;

    const port = this.server.address().port;
    this.args.push(`tcp://127.0.0.1:${port}`);
    this.childProcess = spawn(this.ffmpegPath, this.args, { stdio: ['ignore', 'ignore', 'pipe'] });
    this.childProcess.stderr.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.error(`[HomeKit Cam] recording ffmpeg: ${msg}`);
    });
  }

  destroy() {
    this.socket?.destroy();
    this.childProcess?.kill();
    this.socket = undefined;
    this.childProcess = undefined;
    this.destroyed = true;
  }

  // Yields MP4Atoms until the socket closes (throws to signal EOF).
  async *generator() {
    await this.connectPromise;
    if (!this.socket || !this.childProcess) throw new Error('MP4StreamingServer: not connected');
    for (;;) {
      const header = await this._read(8);
      const length = header.readInt32BE(0) - 8;
      const type   = header.slice(4).toString();
      const data   = await this._read(length);
      yield { header, length, type, data };
    }
  }

  _read(length) {
    if (!this.socket) throw new Error('MP4StreamingServer: reading from closed socket');
    if (!length) return Buffer.alloc(0);
    const buf = this.socket.read(length);
    if (buf) return buf;
    return new Promise((resolve, reject) => {
      const onReadable = () => {
        const v = this.socket.read(length);
        if (v) { cleanup(); resolve(v); }
      };
      const onClose = () => { cleanup(); reject(new Error('MP4StreamingServer: socket closed mid-read')); };
      const cleanup = () => {
        this.socket?.removeListener('readable', onReadable);
        this.socket?.removeListener('close', onClose);
      };
      this.socket.on('readable', onReadable);
      this.socket.on('close', onClose);
    });
  }
}

// Binds to an OS-assigned free UDP port, then releases it — the standard
// (small-race-window, community-accepted) technique ffmpeg-based HomeKit
// camera bridges use to learn a free port before ffmpeg itself binds it a
// moment later.
function getFreeUDPPort() {
  return new Promise((resolve, reject) => {
    const sock = dgram.createSocket('udp4');
    sock.once('error', reject);
    sock.bind(0, () => {
      const { port } = sock.address();
      sock.close(() => resolve(port));
    });
  });
}

class CameraDelegate {
  constructor(cam) {
    this.cam       = cam;
    this._sessions = new Map();
  }

  // ── Snapshot ──────────────────────────────────────────────

  async handleSnapshotRequest(_request, callback) {
    // Prefer a direct fetch function (used by UniFi Protect cameras)
    if (typeof this.cam.fetchSnapshot === 'function') {
      try {
        callback(undefined, await this.cam.fetchSnapshot());
      } catch (err) {
        console.error(`[HomeKit Cam] Snapshot failed (${this.cam.name}):`, err.message);
        callback(err);
      }
      return;
    }

    const url = this.cam.snapshotUrl;
    if (!url) {
      callback(new Error('No snapshot URL configured'));
      return;
    }
    try {
      const res = await fetch(`${url}?_=${Date.now()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      callback(undefined, Buffer.from(await res.arrayBuffer()));
    } catch (err) {
      console.error(`[HomeKit Cam] Snapshot failed (${this.cam.name}):`, err.message);
      callback(err);
    }
  }

  // ── Stream prepare ────────────────────────────────────────

  async prepareStream(request, callback) {
    const videoSSRC = CameraController.generateSynchronisationSource();
    const audioSSRC = CameraController.generateSynchronisationSource();

    // For two-way audio, the port we hand back below is where the
    // *controller* will actually send its own outgoing (microphone) SRTP
    // audio — echoing back request.audio.port (the controller's own port)
    // would be wrong here, unlike video/one-way audio where our own
    // receiving port is never used for anything. See
    // RTPStreamManagement.js's generateSetupEndpointResponse: the response
    // port becomes the ACCESSORY_ADDRESS's AUDIO_RTP_PORT sent to the
    // controller.
    let localAudioPort = request.audio.port;
    if (this.cam.twoWayAudio) {
      try {
        localAudioPort = await getFreeUDPPort();
      } catch (err) {
        console.error(`[HomeKit Cam] Could not allocate a local audio port (${this.cam.name}), falling back to one-way: ${err.message}`);
      }
    }

    this._sessions.set(request.sessionID, {
      targetAddress: request.targetAddress,
      videoPort:     request.video.port,
      videoSRTPKey:  Buffer.concat([request.video.srtp_key, request.video.srtp_salt]),
      videoSSRC,
      audioPort:     request.audio.port,
      audioSRTPKey:  Buffer.concat([request.audio.srtp_key, request.audio.srtp_salt]),
      audioSSRC,
      localAudioPort,
      ffmpeg:        null,
      backchannelRTSP:   null,
      backchannelFfmpeg: null,
      backchannelSdpFile: null,
    });

    // hap-nodejs calls this as (error, response) — a single-argument call
    // gets read as a truthy, message-less "error", so the whole prepare
    // request silently fails and _startStream never runs. See
    // RTPStreamManagement.js: `if (error || !response) { ... }`.
    callback(undefined, {
      video: { port: request.video.port, ssrc: videoSSRC, srtp_key: request.video.srtp_key, srtp_salt: request.video.srtp_salt },
      audio: { port: localAudioPort, ssrc: audioSSRC, srtp_key: request.audio.srtp_key, srtp_salt: request.audio.srtp_salt },
    });
  }

  // ── Stream start/reconfigure/stop ─────────────────────────

  handleStreamRequest(request, callback) {
    switch (request.type) {
      case StreamRequestTypes.START: {
        const session = this._sessions.get(request.sessionID);
        if (session) this._startStream(session, request.video, request.audio);
        callback();
        break;
      }
      case StreamRequestTypes.RECONFIGURE:
        callback();
        break;
      case StreamRequestTypes.STOP:
        this._stopStream(request.sessionID);
        callback();
        break;
      default:
        callback();
    }
  }

  // ── ffmpeg ────────────────────────────────────────────────

  _startStream(session, videoInfo, audioInfo) {
    if (!this.cam.url) {
      console.warn(`[HomeKit Cam] No RTSP URL for ${this.cam.name} — snapshot only`);
      return;
    }

    const { targetAddress, videoPort, videoSSRC, videoSRTPKey, audioPort, audioSSRC, audioSRTPKey } = session;
    const fps     = videoInfo?.fps          || 15;
    const bitrate = videoInfo?.max_bit_rate || 300;
    const width   = videoInfo?.width        || 1280;
    const height  = videoInfo?.height       || 720;

    // cam.liveVideo: 'copy' sends the camera's own H.264 as-is (near-zero
    // CPU per viewer, at the source's resolution/bitrate rather than the
    // negotiated one — fine on a LAN for an H.264 camera with short GOPs).
    // Otherwise transcode, with x264's ultrafast preset: the default
    // "medium" preset pinned a full core per viewer on low-power hosts.
    // cam.maxFps caps the output rate at the source's real frame rate so a
    // 15 fps camera isn't padded to the 30 fps HomeKit asks for.
    const outFps = Math.min(fps, Number(this.cam.maxFps) || fps);
    const videoArgs = this.cam.liveVideo === 'copy'
      ? ['-vcodec', 'copy']
      : [
          // Scale to whatever resolution HomeKit actually negotiated — the
          // source camera's native resolution can exceed it (e.g. this
          // stream is 1920x1080), and encoding un-scaled at a fixed low
          // H.264 level silently fails: libx264 rejects the frame's
          // macroblock count for that level instead of erroring loudly.
          '-vf', `scale=${width}:${height}`,
          '-vcodec', 'libx264',
          '-preset', 'ultrafast', '-tune', 'zerolatency',
          '-profile:v', 'baseline',
          // 4.0 comfortably covers every resolution in STREAMING_OPTIONS
          // (up to 1920x1080), unlike the previous hardcoded 3.1.
          '-level:v', '4.0',
          '-b:v', `${bitrate}k`,
          '-bufsize', `${bitrate * 4}k`,
          '-maxrate', `${bitrate}k`,
          '-r', String(outFps),
          '-g', String(outFps * 2),
          '-pix_fmt', 'yuv420p',
        ];

    // One ffmpeg process pulling the RTSP source once, with two independent
    // encode+output chains (-map picks which stream each one that follows
    // applies to) — rather than a second process re-pulling the same
    // source, which would double the load on it per viewing session.
    const args = [
      '-loglevel', 'error',
      '-rtsp_transport', 'tcp',
      '-i', this.cam.url,

      // ── video ──
      '-map', '0:v:0',
      ...videoArgs,
      '-payload_type', '99',
      '-ssrc', String(videoSSRC),
      '-f', 'rtp',
      '-srtp_out_suite', 'AES_CM_128_HMAC_SHA1_80',
      '-srtp_out_params', videoSRTPKey.toString('base64'),
      `srtp://${targetAddress}:${videoPort}?rtcpport=${videoPort}&pkt_size=1316`,
    ];

    // ── audio (only if the source has an audio track and negotiated OPUS —
    // the only codec STREAMING_OPTIONS declares) ──
    if (audioInfo?.codec === 'OPUS' && audioPort) {
      const audioBitrate = audioInfo.max_bit_rate || 24;
      args.push(
        '-map', '0:a:0?',
        '-acodec', 'libopus',
        '-ar', String((audioInfo.sample_rate || 24) * 1000),
        '-ac', '1',
        '-b:a', `${audioBitrate}k`,
        '-application', 'lowdelay',
        // 20ms is what virtually every HomeKit controller negotiates and
        // what every known working ffmpeg-based HomeKit camera bridge
        // hardcodes — safer than trusting audioInfo.packet_time exactly.
        '-frame_duration', '20',
        '-payload_type', String(audioInfo.pt),
        '-ssrc', String(audioSSRC),
        '-f', 'rtp',
        '-srtp_out_suite', 'AES_CM_128_HMAC_SHA1_80',
        '-srtp_out_params', audioSRTPKey.toString('base64'),
        `srtp://${targetAddress}:${audioPort}?rtcpport=${audioPort}&pkt_size=188`,
      );
    }

    console.log(`[HomeKit Cam] Stream start: ${this.cam.name} → ${targetAddress}:${videoPort} (${this.cam.liveVideo === 'copy' ? 'video copy' : `${width}x${height}@${outFps} x264`})${audioInfo?.codec === 'OPUS' ? ' (+audio)' : ''}`);
    const proc = spawn('ffmpeg', args);

    proc.stderr.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.error(`[HomeKit Cam] ffmpeg [${this.cam.name}]: ${msg}`);
    });
    proc.on('error', (err) => {
      if (err.code === 'ENOENT') {
        console.error('[HomeKit Cam] ffmpeg not found — install ffmpeg for live streaming (snapshot still works)');
      } else {
        console.error(`[HomeKit Cam] ffmpeg error [${this.cam.name}]:`, err.message);
      }
    });
    proc.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.warn(`[HomeKit Cam] ffmpeg exited [${this.cam.name}]: code ${code}`);
      }
    });

    session.ffmpeg = proc;

    if (this.cam.twoWayAudio && audioInfo?.codec === 'OPUS' && session.localAudioPort !== audioPort) {
      this._startBackchannel(session, audioInfo).catch((err) =>
        console.error(`[HomeKit Cam] Talk-back setup failed (${this.cam.name}): ${err.message}`));
    }
  }

  // ── Talk-back (two-way audio) ──────────────────────────────
  //
  // HomeKit's outgoing (microphone) audio arrives as SRTP/Opus on
  // session.localAudioPort. One ffmpeg process receives + decrypts + decodes
  // it (via a minimal SDP file describing that port/codec/crypto — ffmpeg's
  // RTSP input can't do this on its own, there's no live SRTP "input URL"
  // without first describing what's expected), transcodes to PCMU/8000
  // (matching tipc's backchannel SDP), and sends plain RTP straight to
  // tipc's backchannel port. A tiny RTSP client (rtsp-backchannel.js) does
  // nothing but the SETUP handshake needed to learn that port and keep the
  // session alive — see its header comment for the exact wire protocol.
  async _startBackchannel(session, audioInfo) {
    const host = new URL(this.cam.url).hostname;
    const rtsp = new RTSPBackchannel(this.cam.url, session.localAudioPort);
    const serverPort = await rtsp.connect();
    session.backchannelRTSP = rtsp;

    const sdp = [
      'v=0',
      'o=- 0 0 IN IP4 127.0.0.1',
      's=HomeKit Talk',
      'c=IN IP4 0.0.0.0',
      't=0 0',
      `m=audio ${session.localAudioPort} RTP/SAVP ${audioInfo.pt}`,
      `a=rtpmap:${audioInfo.pt} opus/48000/2`,
      `a=crypto:1 AES_CM_128_HMAC_SHA1_80 inline:${session.audioSRTPKey.toString('base64')}`,
      '',
    ].join('\r\n');
    const tempSdp = path.join(os.tmpdir(), `homekit-talk-${session.audioSSRC}-${Date.now()}.sdp`);
    fs.writeFileSync(tempSdp, sdp);
    session.backchannelSdpFile = tempSdp;

    const args = [
      '-loglevel', 'error',
      '-protocol_whitelist', 'file,udp,rtp,crypto',
      '-f', 'sdp',
      '-i', tempSdp,
      '-acodec', 'pcm_mulaw',
      '-ar', '8000',
      '-ac', '1',
      '-f', 'rtp',
      `rtp://${host}:${serverPort}`,
    ];

    console.log(`[HomeKit Cam] Talk-back start: ${this.cam.name} (local:${session.localAudioPort} → tipc:${serverPort})`);
    const proc = spawn('ffmpeg', args);
    proc.stderr.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.error(`[HomeKit Cam] talk-back ffmpeg [${this.cam.name}]: ${msg}`);
    });
    proc.on('error', (err) => console.error(`[HomeKit Cam] talk-back ffmpeg error [${this.cam.name}]:`, err.message));
    session.backchannelFfmpeg = proc;
  }

  _stopStream(sessionID) {
    const session = this._sessions.get(sessionID);
    if (session?.ffmpeg) {
      session.ffmpeg.kill('SIGTERM');
      session.ffmpeg = null;
    }
    if (session?.backchannelFfmpeg) {
      session.backchannelFfmpeg.kill('SIGTERM');
      session.backchannelFfmpeg = null;
    }
    if (session?.backchannelRTSP) {
      session.backchannelRTSP.close();
      session.backchannelRTSP = null;
    }
    if (session?.backchannelSdpFile) {
      fs.unlink(session.backchannelSdpFile, () => {});
      session.backchannelSdpFile = null;
    }
    this._sessions.delete(sessionID);
  }

  forwardCloseConnection(sessionID) {
    this._stopStream(sessionID);
  }

  // ── HomeKit Secure Video (recording) ───────────────────────

  updateRecordingActive(active) {
    this._recordingActive = active;
    console.log(`[HomeKit Cam] Recording active set to ${active} (${this.cam.name})`);
  }

  updateRecordingConfiguration(configuration) {
    // HAP may clear this (undefined) e.g. after a factory reset while a
    // recording is still in flight — handleRecordingStreamRequest holds
    // onto whatever configuration was current when it started, so an
    // in-progress recording keeps using its own settings rather than
    // switching mid-stream.
    this._recordingConfig = configuration;
    if (configuration) {
      const [w, h, fps] = configuration.videoCodec.resolution;
      console.log(`[HomeKit Cam] Recording configured (${this.cam.name}): ${w}x${h}@${fps}, prebuffer ${configuration.prebufferLength}ms, triggers [${configuration.eventTriggerTypes.join(',')}]`);
    } else {
      console.log(`[HomeKit Cam] Recording configuration cleared (${this.cam.name})`);
    }
  }

  // Pulls cam.url once, muxes it straight to fragmented MP4 (H.264 +
  // AAC-LC) via a single ffmpeg process, and yields each moov/mdat
  // fragment to HAP as it arrives. Stops the moment the camera's own
  // motion sensor (driven by object-detection.js's per-camera "any object
  // detected" signal — see homekit-bridge.js) clears, so a recording
  // roughly matches how long something was actually in frame.
  async *handleRecordingStreamRequest(streamId) {
    const config = this._recordingConfig;
    if (!config || !this.cam.url) return;

    const [width, height, fps] = config.videoCodec.resolution;
    const profile = H264_PROFILE_NAME[config.videoCodec.parameters.profile] || 'high';
    const level   = H264_LEVEL_NAME[config.videoCodec.parameters.level] || '4.0';

    const audioActive = !!this.controller?.recordingManagement
      ?.recordingManagementService.getCharacteristic(Characteristic.RecordingAudioActive).value;
    const audioArgs = audioActive
      ? [
          '-acodec', 'aac',
          '-ar', `${AUDIO_SAMPLERATE_KHZ[config.audioCodec.samplerate] || '24'}k`,
          '-b:a', `${config.audioCodec.bitrate}k`,
          '-ac', String(config.audioCodec.audioChannels || 1),
        ]
      : ['-an'];

    // cam.hksvVideo: 'copy' passes the camera's own H.264 through untouched
    // (near-zero CPU) — fine when the source is H.264 with keyframes at
    // least every ~4 s, which HKSV fragments on. Otherwise re-encode; the
    // ultrafast preset is the one that keeps up in real time on low-power
    // hosts (x264's default "medium" managed 0.47x at 1080p on an AMD
    // GX-215JJ, so recordings fell behind and failed).
    // The copied stream keeps the camera's own SPS, which may claim a higher
    // level than the one negotiated (the Wejście doorbell says 5.0 for
    // 1080p15, which fits 4.0) — rewrite the level so the Home hub gets what
    // it agreed to.
    const videoArgs = this.cam.hksvVideo === 'copy'
      ? ['-codec:v', 'copy', '-bsf:v', `h264_metadata=level=${level.replace('.', '')}`]
      : [
          '-codec:v', 'libx264',
          '-preset', 'ultrafast', '-tune', 'zerolatency',
          '-pix_fmt', 'yuv420p',
          '-vf', `scale=${width}:${height}`,
          '-r', String(fps),
          '-profile:v', profile,
          '-level:v', level,
          '-b:v', `${config.videoCodec.parameters.bitRate}k`,
          '-force_key_frames', `expr:eq(t,n_forced*${config.videoCodec.parameters.iFrameInterval / 1000})`,
        ];

    const args = [
      '-loglevel', 'error',
      '-rtsp_transport', 'tcp',
      '-i', this.cam.url,
      ...audioArgs,
      '-sn', '-dn',
      ...videoArgs,
      '-f', 'mp4',
      '-fflags', '+genpts', '-reset_timestamps', '1',
      '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
    ];

    console.log(`[HomeKit Cam] Recording start: ${this.cam.name} (streamId ${streamId}, video ${this.cam.hksvVideo === 'copy' ? 'copy' : `${width}x${height} x264`}, audio ${audioActive ? 'on' : 'off'})`);
    cameraLog.push(this.cam.name, 'recording', `HKSV recording started${audioActive ? ' (with audio)' : ''}`);
    const server = new MP4StreamingServer('ffmpeg', args);
    this._recordingServer = server;
    await server.start();
    if (server.destroyed) return;

    const motion = this.controller?.motionService;
    let pending = [];
    const t0 = Date.now();
    this._recStats = { streamId, t0, fragments: 0, bytes: 0, firstMs: null };
    try {
      for await (const box of server.generator()) {
        pending.push(box.header, box.data);
        if (box.type !== 'moov' && box.type !== 'mdat') continue;

        const fragment = Buffer.concat(pending);
        pending = [];
        const st = this._recStats;
        if (st.firstMs === null) st.firstMs = Date.now() - t0;
        st.fragments++;
        st.bytes += fragment.length;
        const stillDetected = motion ? motion.getCharacteristic(Characteristic.MotionDetected).value : true;
        const isLast = !stillDetected;
        yield { data: fragment, isLast };
        if (isLast) {
          console.log(`[HomeKit Cam] Recording end (motion cleared): ${this.cam.name}`);
          cameraLog.push(this.cam.name, 'recording', 'HKSV recording ended (motion cleared)');
          break;
        }
      }
    } catch (err) {
      if (!server.destroyed) {
        console.error(`[HomeKit Cam] Recording stream failed (${this.cam.name}): ${err.message}`);
        cameraLog.push(this.cam.name, 'recording', `HKSV recording failed: ${err.message}`);
      }
    }
  }

  closeRecordingStream(streamId, reason) {
    // reason: HDSProtocolSpecificErrorReason from the Home hub (0 normal,
    // 1 not allowed, 2 busy, 3 cancelled, 4 unsupported, 5 unexpected failure,
    // 6 timeout, 7 bad data, 8 protocol error, 9 invalid configuration)
    const st = this._recStats;
    if (st && st.streamId === streamId) {
      const name = HKSV_CLOSE_REASON[reason] ?? (reason === undefined ? 'by LSH' : `code ${reason}`);
      console.log(`[HomeKit Cam] Recording closed (${this.cam.name}): ${name} after ${((Date.now() - st.t0) / 1000).toFixed(1)}s, `
        + `${st.fragments} fragment(s), ${(st.bytes / 1024).toFixed(0)} KiB, first fragment at ${st.firstMs ?? '-'} ms`);
      if (reason !== undefined && reason !== 0) cameraLog.push(this.cam.name, 'recording', `HKSV recording rejected by Home hub: ${name}`);
      this._recStats = null;
    }
    this._recordingServer?.destroy();
    this._recordingServer = null;
  }

  acknowledgeStream(streamId) {
    this.closeRecordingStream(streamId, 0);   // hub confirmed the final fragment
  }
}

module.exports = { CameraDelegate, buildStreamingOptions, buildRecordingOptions };

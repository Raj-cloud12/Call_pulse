import React, { useState, useEffect, useRef } from 'react';
import { callsApi } from '../../services/api';
import { audioSim } from '../../utils/audioSimulator';
import { LiveSpeechAnalyzer } from '../../utils/speechRecognition';
import { ZEGO_CONFIG, generateCallRoomId } from '../../services/zegoService';
import { ZegoUIKitPrebuilt } from '@zegocloud/zego-uikit-prebuilt';
import { useAuth } from '../../context/AuthContext';
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  FileText,
  Clock,
  Sparkles,
  Bot,
  User,
  Video,
  Radio,
  Copy,
  Check,
  AlertTriangle,
  Flame,
  Lightbulb,
  ExternalLink,
  Settings,
  Key,
  ShieldCheck
} from 'lucide-react';

export const ActiveCallModal = ({
  lead,
  isOpen,
  onClose,
  onCallEnded,
}) => {
  const { user } = useAuth();
  const [callId, setCallId] = useState(null);
  const [callStatus, setCallStatus] = useState('CONNECTING'); // CONNECTING, RINGING, CONNECTED, ENDED
  const [callMode, setCallMode] = useState('live_mic'); // 'live_mic', 'zego_meeting', 'simulation'
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [notes, setNotes] = useState('');
  const [transcriptLines, setTranscriptLines] = useState([]);
  const [interimText, setInterimText] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [zegoRoomId, setZegoRoomId] = useState('');
  const [zegoError, setZegoError] = useState(null);
  const [showZegoSettings, setShowZegoSettings] = useState(false);

  // Zego Credentials state
  const [customAppId, setCustomAppId] = useState(ZEGO_CONFIG.getAppId() || '');
  const [customSecret, setCustomSecret] = useState(ZEGO_CONFIG.getServerSecret() || '');

  // Live in-call AI Intelligence state
  const [liveSentiment, setLiveSentiment] = useState('Positive');
  const [liveObjections, setLiveObjections] = useState([]);
  const [liveCoachHint, setLiveCoachHint] = useState('Introduce CallPulse AI capabilities and ask about their CRM dialer requirements.');
  const [liveIntent, setLiveIntent] = useState('Exploratory Discussion');

  const timerRef = useRef(null);
  const speechAnalyzerRef = useRef(null);
  const zegoContainerRef = useRef(null);
  const zegoInstanceRef = useRef(null);

  // Simulated dialogue templates
  const conversationScripts = [
    {
      speaker: 'sales',
      text: `Hello ${lead?.name || 'there'}, this is ${user?.name || 'CallPulse sales'}. How are you doing today?`,
      time: 2,
    },
    {
      speaker: 'customer',
      text: `Hi! I'm doing well. Yes, we saw CallPulse AI automated dialer features for sales teams.`,
      time: 5,
    },
    {
      speaker: 'sales',
      text: `Great! CallPulse tracks calls, generates live transcripts, and automates follow-up reminders.`,
      time: 10,
    },
    {
      speaker: 'customer',
      text: `That solves our biggest CRM tracking issue. Can you send a custom quote and schedule a team demo for next week?`,
      time: 16,
    },
    {
      speaker: 'sales',
      text: `Absolutely! I can prepare the 20-rep proposal and book our demo for Tuesday afternoon.`,
      time: 22,
    }
  ];

  // Initialize call session
  useEffect(() => {
    if (!isOpen || !lead) return;

    let isSubscribed = true;
    setSeconds(0);
    setTranscriptLines([]);
    setInterimText('');
    setNotes('');
    setZegoError(null);
    setCallStatus('CONNECTING');
    const roomId = generateCallRoomId(lead.id);
    setZegoRoomId(roomId);

    audioSim.playTone(697, 1209, 0.2);

    // 1. Create backend call record
    const startCallRecord = async () => {
      try {
        const res = await callsApi.startCall(lead.id);
        if (isSubscribed) {
          setCallId(res.data.call_id);
          setCallStatus('RINGING');
          audioSim.startRinging();

          setTimeout(() => {
            if (isSubscribed) {
              setCallStatus('CONNECTED');
              audioSim.playConnected();
            }
          }, 1800);
        }
      } catch (err) {
        console.error('Call initialization error', err);
        if (isSubscribed) setCallStatus('CONNECTED');
      }
    };

    startCallRecord();

    return () => {
      isSubscribed = false;
      audioSim.stopRinging();
      if (timerRef.current) clearInterval(timerRef.current);
      if (speechAnalyzerRef.current) speechAnalyzerRef.current.stop();
      if (zegoInstanceRef.current) {
        try { zegoInstanceRef.current.destroy(); } catch (e) {}
      }
    };
  }, [isOpen, lead]);

  // Timer runner
  useEffect(() => {
    if (callStatus === 'CONNECTED') {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callStatus]);

  // Handle Live Microphone Speech Recognition
  useEffect(() => {
    if (callStatus === 'CONNECTED' && callMode === 'live_mic') {
      speechAnalyzerRef.current = new LiveSpeechAnalyzer(
        (chunk) => {
          if (chunk.isFinal && chunk.text) {
            setTranscriptLines((prev) => [
              ...prev,
              {
                speaker: 'sales',
                text: chunk.text,
                timestamp: chunk.timestamp,
              },
            ]);
            setInterimText('');
            analyzeLiveText(chunk.text);
          } else {
            setInterimText(chunk.text);
          }
        },
        () => {}
      );
      speechAnalyzerRef.current.start();
    } else {
      if (speechAnalyzerRef.current) speechAnalyzerRef.current.stop();
    }

    return () => {
      if (speechAnalyzerRef.current) speechAnalyzerRef.current.stop();
    };
  }, [callStatus, callMode]);

  // Handle Simulation Mode
  useEffect(() => {
    if (callStatus !== 'CONNECTED' || callMode !== 'simulation') return;

    conversationScripts.forEach((script) => {
      if (seconds === script.time) {
        setTranscriptLines((prev) => {
          if (prev.some((p) => p.text === script.text)) return prev;
          return [...prev, script];
        });
        analyzeLiveText(script.text);
      }
    });
  }, [seconds, callStatus, callMode]);

  // Initialize ZegoCloud WebRTC Meeting when in zego_meeting mode
  useEffect(() => {
    if (callStatus === 'CONNECTED' && callMode === 'zego_meeting' && zegoContainerRef.current) {
      const initZego = async () => {
        try {
          setZegoError(null);
          const appID = Number(customAppId) || ZEGO_CONFIG.getAppId();
          const serverSecret = customSecret || ZEGO_CONFIG.getServerSecret();
          const userID = `rep_${user?.id || '101'}`;
          const userName = user?.name || 'Sales Representative';

          const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
            appID,
            serverSecret,
            zegoRoomId,
            userID,
            userName
          );

          const zp = ZegoUIKitPrebuilt.create(kitToken);
          zegoInstanceRef.current = zp;

          zp.joinRoom({
            container: zegoContainerRef.current,
            scenario: {
              mode: ZegoUIKitPrebuilt.OneONoneCall,
            },
            showScreenSharingButton: true,
            showPreJoinView: false,
            turnOnMicrophoneWhenJoining: true,
            turnOnCameraWhenJoining: false,
            showMyCameraToggleButton: true,
            showMyMicrophoneToggleButton: true,
            showAudioVideoSettingsButton: true,
          });
        } catch (e) {
          console.warn('Zego meeting init notice:', e);
          setZegoError('ZegoCloud requires your free AppID & ServerSecret from console.zegocloud.com. You can configure them below or use the Native Live Mic calling mode.');
        }
      };

      initZego();
    }
  }, [callStatus, callMode, zegoRoomId, customAppId, customSecret]);

  // Real-time AI analyzer function
  const analyzeLiveText = (newText) => {
    const lower = newText.toLowerCase();

    // Sentiment
    if (lower.includes('great') || lower.includes('yes') || lower.includes('interested') || lower.includes('love') || lower.includes('demo') || lower.includes('quote')) {
      setLiveSentiment('Positive (High Buying Intent)');
      setLiveIntent('Commercial Evaluation / Demo Booking');
    } else if (lower.includes('expensive') || lower.includes('busy') || lower.includes('budget') || lower.includes('competitor') || lower.includes('no')) {
      setLiveSentiment('Hesitant / Objection Detected');
    }

    // Objections
    if (lower.includes('price') || lower.includes('cost') || lower.includes('expensive') || lower.includes('budget')) {
      setLiveObjections((prev) => Array.from(new Set([...prev, 'Pricing / Budget Constraint'])));
      setLiveCoachHint('💡 AI Coach: Buyer mentioned budget. Emphasize CallPulse 3x SDR productivity and quarterly billing options.');
    }
    if (lower.includes('manager') || lower.includes('team') || lower.includes('approval') || lower.includes('boss')) {
      setLiveObjections((prev) => Array.from(new Set([...prev, 'Internal Stakeholder Approval'])));
      setLiveCoachHint('💡 AI Coach: Offer to send an Executive Summary Deck and invite their Sales Director to the demo.');
    }
    if (lower.includes('demo') || lower.includes('quote') || lower.includes('proposal')) {
      setLiveCoachHint('🔥 AI Coach: Strong buying signal! Lock in a specific calendar slot (e.g., Tuesday 2:00 PM) before concluding.');
    }
  };

  const handleSaveZegoCredentials = (e) => {
    e.preventDefault();
    ZEGO_CONFIG.saveConfig(customAppId, customSecret);
    setShowZegoSettings(false);
    setZegoError(null);
    // Reload Zego container
    setCallMode('live_mic');
    setTimeout(() => setCallMode('zego_meeting'), 300);
  };

  const handleEndCall = () => {
    audioSim.playHangup();
    if (timerRef.current) clearInterval(timerRef.current);
    if (speechAnalyzerRef.current) speechAnalyzerRef.current.stop();
    setCallStatus('ENDED');

    const fullTranscript = transcriptLines
      .map((l) => `${l.speaker === 'sales' ? 'Sales Rep' : lead?.name || 'Customer'}: ${l.text}`)
      .join('\n');

    onCallEnded({
      callId,
      lead,
      durationSeconds: Math.max(seconds, 1),
      notes,
      transcript: fullTranscript || `Call session conducted with ${lead?.name}. Discussed product requirements.`,
    });
  };

  const copyMeetingLink = () => {
    const link = `${window.location.origin}?call_room=${zegoRoomId}&lead=${encodeURIComponent(lead?.name || 'Lead')}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen || !lead) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-white flex flex-col max-h-[92vh]">
        {/* Call Header Bar */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Phone className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg sm:text-xl font-bold text-white">{lead.name}</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                  {lead.company || 'Direct'}
                </span>
              </div>
              <p className="text-xs text-slate-400">{lead.phone} • {lead.email || 'Email unlisted'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Call Mode Switcher */}
            <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setCallMode('live_mic')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center space-x-1 ${
                  callMode === 'live_mic' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
                title="Real-World Native Microphone Voice Call (Zero API Key needed)"
              >
                <Mic className="w-3 h-3 text-emerald-400" />
                <span>Live Mic AI</span>
              </button>

              <button
                type="button"
                onClick={() => setCallMode('zego_meeting')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center space-x-1 ${
                  callMode === 'zego_meeting' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
                title="ZegoCloud WebRTC Live Meeting Room"
              >
                <Video className="w-3 h-3" />
                <span>ZegoCloud Room</span>
              </button>

              <button
                type="button"
                onClick={() => setCallMode('simulation')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center space-x-1 ${
                  callMode === 'simulation' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
                title="Automated dialogue script simulation"
              >
                <Radio className="w-3 h-3" />
                <span>Simulation</span>
              </button>
            </div>

            {/* Timer Badge */}
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${callStatus === 'CONNECTED' ? 'bg-emerald-400 animate-ping' : 'bg-amber-400 animate-pulse'}`} />
              <span className="font-semibold text-white tracking-wider">
                {callStatus === 'CONNECTED' ? formatTimer(seconds) : callStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Real-time AI Assistant Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-gradient-to-r from-indigo-950 via-slate-950 to-purple-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 text-indigo-300">
            <Sparkles className="w-4 h-4 text-yellow-400 shrink-0 animate-spin" />
            <span className="font-bold text-yellow-300">Live AI Meeting Intelligence:</span>
            <span className="text-slate-200 truncate max-w-md">{liveCoachHint}</span>
          </div>

          <div className="flex items-center space-x-2">
            {callMode === 'zego_meeting' && (
              <>
                <button
                  onClick={copyMeetingLink}
                  className="px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 text-[11px] font-semibold flex items-center space-x-1 transition-all cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Link Copied!' : 'Copy Customer Link'}</span>
                </button>

                <button
                  onClick={() => setShowZegoSettings(!showZegoSettings)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold flex items-center space-x-1 transition-all cursor-pointer"
                  title="Configure ZegoCloud AppID & Secret"
                >
                  <Key className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Zego Keys</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* ZegoCloud Credentials Drawer when clicked */}
        {showZegoSettings && (
          <div className="p-4 bg-slate-950 border-b border-indigo-500/30 text-xs animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-yellow-400" />
                Configure Free ZegoCloud API Credentials
              </span>
              <a
                href="https://console.zegocloud.com/"
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:underline flex items-center gap-1 font-semibold text-[11px]"
              >
                <span>Get Free AppID at console.zegocloud.com</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <form onSubmit={handleSaveZegoCredentials} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="number"
                value={customAppId}
                onChange={(e) => setCustomAppId(e.target.value)}
                placeholder="Zego AppID (e.g. 1234567890)"
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
              />
              <input
                type="text"
                value={customSecret}
                onChange={(e) => setCustomSecret(e.target.value)}
                placeholder="Server Secret (32 hex characters)"
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
              >
                Save & Connect ZegoCloud
              </button>
            </form>
          </div>
        )}

        {/* Live Audio / Video & Transcript Center */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {callMode === 'zego_meeting' ? (
            <div className="space-y-3">
              {zegoError && (
                <div className="p-3.5 rounded-2xl bg-indigo-950/70 border border-indigo-500/40 text-xs text-indigo-200 flex items-start space-x-3">
                  <Key className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold text-white">How to get your free ZegoCloud API Credentials:</p>
                    <ol className="list-decimal pl-4 space-y-0.5 text-[11px] text-slate-300">
                      <li>Go to <a href="https://console.zegocloud.com/" target="_blank" rel="noreferrer" className="text-blue-400 font-bold underline">console.zegocloud.com</a> (Free 10,000 mins).</li>
                      <li>Create a project & select <strong>Voice & Video Call</strong>.</li>
                      <li>Copy your <strong>AppID</strong> and <strong>ServerSecret</strong>, click <strong>"Zego Keys"</strong> above, and paste them.</li>
                    </ol>
                    <p className="text-[11px] text-emerald-400 pt-1">
                      👉 Or switch to <strong>"Live Mic AI"</strong> mode at the top for real microphone calling with live AI transcription!
                    </p>
                  </div>
                </div>
              )}

              {/* Zego Container */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden min-h-[300px] h-[340px] relative">
                <div ref={zegoContainerRef} className="w-full h-full" />
              </div>
            </div>
          ) : (
            /* Live Mic / Simulation Stream */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Column: Live Conversation Transcript */}
              <div className="space-y-2.5 flex flex-col">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5 text-blue-400" />
                    {callMode === 'live_mic' ? 'Live Microphone Transcript' : 'Simulated Dialogue Stream'}
                  </span>
                  {callMode === 'live_mic' && (
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Listening to Real Mic
                    </span>
                  )}
                </div>

                <div className="flex-1 bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/80 min-h-[220px] max-h-[240px] overflow-y-auto space-y-2 text-xs">
                  {transcriptLines.length === 0 && !interimText ? (
                    <div className="flex flex-col items-center justify-center h-40 text-slate-500 text-center space-y-1">
                      <Mic className="w-6 h-6 text-emerald-400 animate-pulse" />
                      <p className="font-semibold text-slate-300">
                        {callMode === 'live_mic' ? 'Speak into your microphone now' : 'Connecting to audio stream...'}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {callMode === 'live_mic'
                          ? 'Your spoken voice is transcribed in real-time and evaluated by AI'
                          : 'Automated sales dialogue will stream shortly'}
                      </p>
                    </div>
                  ) : (
                    <>
                      {transcriptLines.map((line, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-xl text-xs leading-relaxed ${
                            line.speaker === 'sales'
                              ? 'bg-blue-950/40 text-blue-200 border border-blue-800/30'
                              : 'bg-emerald-950/40 text-emerald-200 border border-emerald-800/30'
                          }`}
                        >
                          <span className="font-bold block text-[10px] uppercase tracking-wider mb-0.5 opacity-75">
                            {line.speaker === 'sales' ? 'You (Sales Rep)' : lead.name}
                          </span>
                          {line.text}
                        </div>
                      ))}
                      {interimText && (
                        <div className="p-2 rounded-xl bg-blue-950/20 text-blue-300/80 border border-dashed border-blue-800/40 italic text-xs">
                          {interimText}...
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Right Column: Live AI Signals & Rep Notes */}
              <div className="space-y-3 flex flex-col">
                {/* Live Sentiment & Intent Badges */}
                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-400">Live Customer Sentiment:</span>
                    <span className="font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                      {liveSentiment}
                    </span>
                  </div>

                  {liveObjections.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                        Live Detected Objections:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {liveObjections.map((obj, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-medium border border-amber-500/20">
                            {obj}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Call Notes Area */}
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      In-Call Notes
                    </span>
                    <span className="text-[10px] text-slate-500">Auto-saved to lead history</span>
                  </div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Record key buyer responses, pricing discussions, or agreed demo slots..."
                    className="flex-1 w-full p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-blue-500 resize-none min-h-[110px]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 bg-slate-950 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                isMuted
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
              title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button
              onClick={() => setIsSpeakerOn(!isSpeakerOn)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                !isSpeakerOn
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
              title={isSpeakerOn ? 'Mute audio' : 'Enable audio'}
            >
              {isSpeakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>

          <button
            onClick={handleEndCall}
            className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center space-x-2 shadow-xl shadow-rose-600/30 transition-all transform active:scale-95 cursor-pointer"
          >
            <PhoneOff className="w-5 h-5" />
            <span>End Call & Analyze ({formatTimer(seconds)})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

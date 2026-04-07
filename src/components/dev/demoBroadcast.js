/**
 * demoBroadcast.js — BroadcastChannel wrapper for cross-window demo sync
 *
 * Enables multiple browser windows (admission, student, parent personas)
 * to stay synchronized during a cinematic demo recording.
 */

const CHANNEL_NAME = 'zeno-demo';

let channel = null;
let listeners = [];

/**
 * Initialize the BroadcastChannel (lazy singleton)
 */
function getChannel() {
  if (!channel && typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => {
      listeners.forEach((fn) => {
        try {
          fn(event.data);
        } catch (err) {
          console.error('[DemoBroadcast] Listener error:', err);
        }
      });
    };
  }
  return channel;
}

/**
 * Send a message to all other demo windows
 * @param {object} message — e.g. { type: 'act', act: 2, label: '...' }
 */
export function broadcast(message) {
  const ch = getChannel();
  if (ch) {
    ch.postMessage(message);
  }
}

/**
 * Subscribe to messages from other demo windows
 * @param {function} callback — called with message data
 * @returns {function} unsubscribe
 */
export function onMessage(callback) {
  getChannel(); // ensure channel is initialized
  listeners.push(callback);
  return () => {
    listeners = listeners.filter((fn) => fn !== callback);
  };
}

/**
 * Broadcast an act transition to all windows
 * @param {number} act — act number (1-6)
 * @param {string} label — act label
 */
export function broadcastAct(act, label) {
  broadcast({ type: 'act', act, label, timestamp: Date.now() });
}

/**
 * Broadcast play/pause state
 * @param {boolean} playing
 */
export function broadcastPlayState(playing) {
  broadcast({ type: 'playstate', playing, timestamp: Date.now() });
}

/**
 * Broadcast that a persona is ready (for initial sync)
 * @param {string} persona
 */
export function broadcastReady(persona) {
  broadcast({ type: 'ready', persona, timestamp: Date.now() });
}

/**
 * Clean up the channel
 */
export function destroyChannel() {
  if (channel) {
    channel.close();
    channel = null;
    listeners = [];
  }
}

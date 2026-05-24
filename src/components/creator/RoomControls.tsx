'use client';

import React, { useState } from 'react';
import { Power, CircleStop } from 'lucide-react';

interface RoomControlsProps {
  isGameRunning: boolean;
  onEndGame: () => void;
  onEndStream: () => Promise<void>;
}

export const RoomControls: React.FC<RoomControlsProps> = ({
  isGameRunning,
  onEndGame,
  onEndStream,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEndStreamConfirm = async () => {
    setLoading(true);
    try {
      await onEndStream();
    } catch (e) {
      console.error(e);
      alert('Failed to end stream. Please try again.');
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  return (
    <div className="p-4 rounded-xl border border-zinc-900 bg-zinc-950 text-text-primary space-y-3.5 shadow-xl">
      <h4 className="text-[10px] uppercase font-bold text-text-muted tracking-wider pb-1.5 border-b border-zinc-900">
        Creator Actions
      </h4>

      <div className="flex flex-col gap-2">
        {/* End Game Trigger */}
        {isGameRunning && (
          <button
            onClick={onEndGame}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-zinc-900 rounded-lg text-xs font-semibold text-red-400 bg-zinc-900/50 hover:bg-red-950/20 hover:border-red-900/30 transition select-none cursor-pointer"
          >
            <CircleStop size={14} />
            <span>End Active Game</span>
          </button>
        )}

        {/* End Stream Trigger */}
        <button
          onClick={() => setShowConfirm(true)}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-transparent rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition select-none cursor-pointer"
        >
          <Power size={14} />
          <span>End Live Stream</span>
        </button>
      </div>

      {/* Confirmation Dialog Overlay */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 max-w-sm w-full text-center space-y-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-sm font-bold text-zinc-150">End stream?</h3>
            <p className="text-xs text-text-muted">
              Are you sure you want to end your stream? This will disconnect all viewers, stop active games, and close the stream room.
            </p>
            <div className="flex gap-2 justify-center pt-2">
              <button
                disabled={loading}
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 border border-zinc-800 rounded-lg text-xs font-semibold text-text-primary hover:bg-zinc-800 transition disabled:opacity-50 select-none cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={loading}
                onClick={handleEndStreamConfirm}
                className="px-4 py-2 border border-transparent rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition disabled:opacity-50 select-none cursor-pointer flex items-center gap-1.5"
              >
                {loading ? 'Closing...' : 'Yes, End Stream'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default RoomControls;

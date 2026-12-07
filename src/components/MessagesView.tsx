import { useState } from 'react';
import { Send } from 'lucide-react';
import { formatRelativeTime } from '../lib/imageUtils';
import type { CreatorProfile, DirectMessageItem } from '../types/instagram';
import { Avatar } from './Avatar';

interface MessagesViewProps {
  currentUserProfile: CreatorProfile | null;
  creators: CreatorProfile[];
  initialRecipientId?: string | null;
  messages: DirectMessageItem[];
  onSendMessage: (recipient: CreatorProfile, text: string) => Promise<void>;
  onSignIn: () => void;
}

export function MessagesView({
  currentUserProfile,
  creators,
  initialRecipientId,
  messages,
  onSendMessage,
  onSignIn,
}: MessagesViewProps) {
  const otherCreators = creators.filter((c) => c.uid !== currentUserProfile?.uid);
  const [selectedId, setSelectedId] = useState<string>(
    initialRecipientId && initialRecipientId !== currentUserProfile?.uid
      ? initialRecipientId
      : otherCreators[0]?.uid || '',
  );
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const selectedCreator =
    otherCreators.find((c) => c.uid === selectedId) || otherCreators[0] || null;
  const selfUid = currentUserProfile?.uid || 'me';

  const activeThread = selectedCreator
    ? messages.filter(
        (m) =>
          (m.senderId === selfUid && m.recipientId === selectedCreator.uid) ||
          (m.senderId === selectedCreator.uid && m.recipientId === selfUid) ||
          (m.senderId === selectedCreator.uid && m.recipientId === 'me') ||
          (m.senderId === 'me' && m.recipientId === selectedCreator.uid),
      )
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCreator || !draft.trim() || sending) return;
    setSending(true);
    await onSendMessage(selectedCreator, draft.trim());
    setDraft('');
    setSending(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-950 grid grid-cols-1 md:grid-cols-12 min-h-[72vh]">
        {/* Thread List */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800 flex flex-col">
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <h1 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              {currentUserProfile ? currentUserProfile.username : 'Messages'}
            </h1>
            {!currentUserProfile && (
              <button
                type="button"
                onClick={onSignIn}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400"
              >
                Sign in
              </button>
            )}
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-900 overflow-y-auto max-h-56 md:max-h-none">
            {otherCreators.map((creator) => {
              const active = creator.uid === selectedCreator?.uid;
              return (
                <button
                  key={creator.uid}
                  type="button"
                  onClick={() => setSelectedId(creator.uid)}
                  className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                    active
                      ? 'bg-zinc-100 dark:bg-zinc-900'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                  }`}
                >
                  <Avatar src={creator.avatarUrl} name={creator.displayName} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                      {creator.displayName}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                      @{creator.username}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Conversation */}
        <div className="md:col-span-8 flex flex-col">
          {selectedCreator ? (
            <>
              <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                <Avatar
                  src={selectedCreator.avatarUrl}
                  name={selectedCreator.displayName}
                  size="sm"
                />
                <div>
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {selectedCreator.displayName}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    @{selectedCreator.username}
                  </p>
                </div>
              </div>

              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[48vh] md:max-h-[54vh]">
                {activeThread.length === 0 ? (
                  <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 py-12">
                    Say hello to @{selectedCreator.username} to start a conversation.
                  </p>
                ) : (
                  activeThread.map((msg) => {
                    const isMine = msg.senderId === selfUid || msg.senderId === 'me';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            isMine
                              ? 'bg-blue-600 text-white'
                              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[11px] text-zinc-400 mt-1 px-1 tabular-nums">
                          {formatRelativeTime(msg.createdAtMs)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${selectedCreator.displayName}...`}
                  maxLength={1000}
                  className="flex-1 h-10 px-4 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  aria-label="Send message"
                  className="min-h-[40px] min-w-[40px] rounded-full bg-blue-600 text-white flex items-center justify-center disabled:opacity-40 hover:bg-blue-700"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-zinc-500">
              Select a conversation
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

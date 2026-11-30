import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { twitchChannel, youtubeSource, type RacelinkOverlay } from '@racelink/overlay';
import { readableColor, splitList } from '../../../racelink/src/renderer/widgets/overlays/anastasia-common/format.ts';
import { useOverlay } from '../../../racelink/src/renderer/widgets/overlays/anastasia-common/useOverlay';
import {
  ChatClock,
  chatKey,
  chatStatus,
  hasHighlight,
  platformOf,
  visibleChat,
} from '../../../racelink/src/renderer/widgets/overlays/streamer-common';
import type { Settings } from './racelink-settings';

const renderHz = 8;

/** The chats the demo talks on, whatever is set. */
const demoChannel = 'racelink';
const demoYoutube = '@racelink';

type ChatMessage = ReturnType<typeof visibleChat>[number];

const badgeTitles: Readonly<Record<string, string>> = {
  broadcaster: 'Streamer',
  moderator: 'Moderator',
  vip: 'VIP',
  subscriber: 'Subscriber',
  member: 'Member',
  verified: 'Verified',
};

function BadgeIcon({ badge }: Readonly<{ badge: string }>) {
  return (
    <svg className={`ch-badge ${badge}`} viewBox="0 0 16 16" aria-label={badgeTitles[badge]}>
      <title>{badgeTitles[badge]}</title>
      {badge === 'moderator' && (
        <>
          <rect width="16" height="16" rx="3" />
          <path d="M4 12 11 5M9 4h3v3M4.5 8.5l3 3" />
        </>
      )}
      {badge === 'broadcaster' && (
        <>
          <rect width="16" height="16" rx="3" />
          <circle cx="8" cy="8" r="3" />
        </>
      )}
      {badge === 'vip' && (
        <>
          <rect width="16" height="16" rx="3" />
          <path d="M8 3.5 12 8 8 12.5 4 8z" />
        </>
      )}
      {badge === 'verified' && (
        <>
          <rect width="16" height="16" rx="3" />
          <path d="M4.6 8.2 7 10.6l4.4-5" />
        </>
      )}
      {(badge === 'subscriber' || badge === 'member') && (
        <>
          <rect width="16" height="16" rx="3" />
          <path d="M8 3.5l1.4 3 3.2.4-2.4 2.2.7 3.2L8 10.7 5.1 12.3l.7-3.2L3.4 6.9l3.2-.4z" />
        </>
      )}
    </svg>
  );
}

function TwitchMark() {
  return (
    <svg className="ch-twitch" viewBox="0 0 16 16" aria-label="Twitch">
      <title>Twitch</title>
      <rect width="16" height="16" rx="3" />
      <path d="M4 3h9v6.2L10.6 11.6H8.6L7 13.2v-1.6H4zM6 4.4v5.4h1.6V8.8M10 4.4v3.2" />
    </svg>
  );
}

function YoutubeMark() {
  return (
    <svg className="ch-youtube" viewBox="0 0 16 16" aria-label="YouTube">
      <title>YouTube</title>
      <rect width="16" height="16" rx="3" />
      <path d="M6.2 4.8v6.4L11.4 8z" />
    </svg>
  );
}

const PlatformMark = ({ platform }: Readonly<{ platform: 'twitch' | 'youtube' }>) =>
  platform === 'youtube' ? <YoutubeMark /> : <TwitchMark />;

function Message({
  message,
  settings,
  highlighted,
}: Readonly<{ message: ChatMessage; settings: Settings; highlighted: boolean }>) {
  const color = readableColor(message.color);
  const badges = settings.showBadges
    ? Object.keys(badgeTitles).filter((badge) => message.badges.includes(badge))
    : [];
  return (
    <li className={`ch-message fx-enter${highlighted ? ' hl' : ''}${message.amount !== null ? ' paid' : ''}`}>
      {settings.showPlatform && <PlatformMark platform={platformOf(message)} />}
      {badges.map((badge) => (
        <BadgeIcon key={badge} badge={badge} />
      ))}
      <b className="ch-name" style={{ color }}>
        {message.displayName}
      </b>
      {message.amount !== null && <span className="ch-amount">{message.amount}</span>}
      <span className="ch-text" style={message.isAction ? { color } : undefined}>
        {message.fragments.map((fragment, index) =>
          fragment.emoteUrl !== null && settings.showEmotes ? (
            <img
              // Fragments never reorder within a message.
              key={`${String(index)}:${fragment.text}`}
              className="ch-emote"
              src={fragment.emoteUrl}
              alt={fragment.text}
              title={fragment.text}
            />
          ) : (
            <span key={`${String(index)}:${fragment.text}`}>{fragment.text}</span>
          ),
        )}
      </span>
    </li>
  );
}

export default function App({ overlay }: Readonly<{ overlay: RacelinkOverlay<Settings> }>) {
  const { telemetry, settings, status } = useOverlay(overlay, renderHz);
  const chat = telemetry.stream.chat;
  const clock = useRef(new ChatClock());
  const [now, setNow] = useState(() => performance.now());
  // A message fades by when it arrived here: tick once a second.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(performance.now());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const demo = status === 'demo';
  const channel = demo ? demoChannel : (twitchChannel(settings.channel) ?? '');
  const youtube = demo ? demoYoutube : youtubeSource(settings.youtube);
  const arrivals = clock.current.observe(chat.messages, performance.now());
  const hidden = splitList(settings.hiddenUsers);
  const words = splitList(settings.highlight);
  const shown = visibleChat(
    chat.messages,
    arrivals,
    {
      channel,
      youtube,
      maxMessages: settings.maxMessages,
      hideAfterSeconds: settings.hideAfter,
      hiddenUsers: hidden,
      hideCommands: settings.hideCommands,
    },
    Math.max(now, performance.now()),
  );

  // Only whole messages: one the window would cut is hidden, never shown in part.
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    const fit = (): void => {
      const box = element.getBoundingClientRect();
      for (const item of element.children) {
        if (!(item instanceof HTMLElement)) continue;
        const rect = item.getBoundingClientRect();
        item.style.visibility = rect.top >= box.top - 0.5 && rect.bottom <= box.bottom + 0.5 ? '' : 'hidden';
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  });

  // Before the first message: what each chat does.
  const hints = shown.length === 0 && !demo ? chatStatus(chat, channel, youtube) : [];
  const youtubeName = youtube === null ? null : (chat.youtube ?? []).find((source) => source.source === youtube)?.channelName ?? youtube;

  const style = {
    '--an-size': `${String(settings.fontSize)}px`,
    '--an-opacity': String(settings.opacity),
    '--an-radius': `${String(settings.radius)}px`,
  } as CSSProperties;

  return (
    <div className="an ch-root" data-theme={settings.theme} style={style}>
      <div className="an-panel ch-panel" data-accent={settings.accentLine ? 'on' : 'off'}>
        {settings.showHeader && (
          <div className="ch-header">
            <b>{settings.title}</b>
            <span className="ch-channels">
              {channel !== '' && (
                <span className="ch-channel">
                  <TwitchMark />
                  {channel}
                </span>
              )}
              {youtubeName !== null && (
                <span className="ch-channel">
                  <YoutubeMark />
                  {youtubeName}
                </span>
              )}
            </span>
          </div>
        )}
        <ul ref={list} className="ch-list">
          {shown.map((message) => (
            <Message
              key={chatKey(message)}
              message={message}
              settings={settings}
              highlighted={words.length > 0 && hasHighlight(message.fragments.map((part) => part.text).join(''), words)}
            />
          ))}
        </ul>
        {hints.map((hint) => (
          <p key={hint.text} className="ch-hint">
            {hint.platform !== null && <PlatformMark platform={hint.platform} />}
            {hint.text}
          </p>
        ))}
      </div>
    </div>
  );
}

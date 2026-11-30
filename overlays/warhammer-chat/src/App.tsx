import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { twitchChannel, youtubeSource, type RacelinkOverlay } from '@racelink/overlay';
import {
  ChatClock,
  chatKey,
  chatStatus,
  hasHighlight,
  messageText,
  platformOf,
  visibleChat,
} from '../../../racelink/src/renderer/widgets/overlays/streamer-common/index.ts';
import { PlatformLogo } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/PlatformLogo';
import { safeColor } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/format.ts';
import { IconBadge } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/Icons';
import { Root } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/Root';
import {
  useNow,
  useOverlay,
} from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/useOverlay';
import type { Settings } from './racelink-settings';

const renderHz = 4;

/** The chats the demo talks on, whatever is set. */
const demoChannel = 'racelink';
const demoYoutube = '@racelink';

/** Badges drawn, in this order (Twitch's and YouTube's); any other badge is left out. */
const badgeKinds = ['broadcaster', 'moderator', 'vip', 'founder', 'subscriber', 'member', 'verified'] as const;

const words = (value: string): string[] =>
  value
    .split(/[,\s]+/)
    .map((word) => word.trim())
    .filter((word) => word !== '');

export default function App({ overlay }: Readonly<{ overlay: RacelinkOverlay<Settings> }>) {
  const { telemetry, settings, status, editMode } = useOverlay(overlay, renderHz);
  const now = useNow(1000);
  const clock = useRef(new ChatClock());
  const list = useRef<HTMLOListElement>(null);

  const { chat } = telemetry.stream;
  const demo = status === 'demo';
  const channel = demo ? demoChannel : (twitchChannel(settings.channel) ?? '');
  const youtube = demo ? demoYoutube : youtubeSource(settings.youtube);
  const arrivals = clock.current.observe(chat.messages, performance.now());
  const shown = visibleChat(
    chat.messages,
    arrivals,
    {
      channel,
      youtube,
      maxMessages: settings.maxMessages,
      hideAfterSeconds: settings.hideAfterSeconds,
      hiddenUsers: words(settings.hiddenUsers),
      hideCommands: settings.hideCommands,
    },
    performance.now(),
  );
  const highlight = words(settings.highlightWords);
  const atTop = settings.align === 'top';
  const ordered = atTop ? [...shown].reverse() : shown;

  // Only whole messages: one the window would cut is hidden, never shown in part.
  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    const fit = (): void => {
      const box = element.getBoundingClientRect();
      for (const item of element.children) {
        if (!(item instanceof HTMLElement)) continue;
        const rect = item.getBoundingClientRect();
        const whole = rect.top >= box.top - 0.5 && rect.bottom <= box.bottom + 0.5;
        item.style.visibility = whole ? '' : 'hidden';
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  });
  void now;

  // Before the first message, in the layout editor: what each chat does.
  const hints = editMode && ordered.length === 0 && !demo ? chatStatus(chat, channel, youtube) : [];

  if (ordered.length === 0 && hints.length === 0) return null;

  return (
    <Root theme={settings.theme} opacity={settings.opacity} fontSize={settings.fontSize} className="wh-chat">
      <ol
        ref={list}
        className={atTop ? 'wh-messages wh-messages--top' : 'wh-messages'}
        aria-live="polite"
      >
        {hints.map((hint) => (
          <li key={hint.text} className="wh-message wh-dim">
            {hint.platform !== null && <PlatformLogo platform={hint.platform} className="wh-logo" />}
            {hint.text}
          </li>
        ))}
        {ordered.map((message) => {
          const color = safeColor(message.color, '');
          const style = color === '' ? undefined : ({ '--wh-name': color } as CSSProperties);
          const lit = highlight.length > 0 && hasHighlight(messageText(message), highlight);
          return (
            <li
              key={chatKey(message)}
              className={[
                'wh-message',
                'fx-enter',
                lit ? 'wh-message--lit' : '',
                message.isAction ? 'wh-message--action' : '',
                message.amount !== null ? 'wh-message--paid' : '',
                settings.boldText ? 'wh-message--bold' : '',
              ].join(' ')}
              style={style}
            >
              {settings.showPlatform && <PlatformLogo platform={platformOf(message)} className="wh-logo" />}
              {settings.showBadges &&
                badgeKinds
                  .filter((kind) => message.badges.includes(kind))
                  .map((kind) => (
                    <span key={kind} className={`wh-badge wh-badge--${kind}`} title={kind}>
                      <IconBadge kind={kind} />
                    </span>
                  ))}
              <b className="wh-user">{message.displayName}</b>{' '}
              {message.amount !== null && <span className="wh-amount">{message.amount}</span>}
              <span className="wh-text">
                {message.fragments.map((fragment, index) =>
                  fragment.emoteUrl !== null && settings.showEmotes ? (
                    <img
                      key={`${String(index)}:${fragment.text}`}
                      className="wh-emote"
                      src={fragment.emoteUrl}
                      alt={fragment.text}
                    />
                  ) : (
                    <span key={`${String(index)}:${fragment.text}`}>{fragment.text}</span>
                  ),
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </Root>
  );
}

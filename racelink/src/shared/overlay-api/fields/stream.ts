import { bool, int, list, nullable, num, obj, oneOf, str, type Infer } from '../schema.js';
import { everyGame } from './common.js';

/** The platforms whose chats Racelink reads. */
export const chatPlatformValues = ['twitch', 'youtube'] as const;
export type ChatPlatform = (typeof chatPlatformValues)[number];

/** Where reading a YouTube source stands. */
export const youtubeChatStatusValues = [
  'connecting',
  'live',
  'offline',
  'notFound',
  'error',
] as const;
export type YoutubeChatStatus = (typeof youtubeChatStatusValues)[number];

const fragmentNode = obj(
  {
    text: str('The text of this part; the emote name for an emote.'),
    emoteUrl: nullable(
      str(
        'Image of a Twitch emote (`https://static-cdn.jtvnw.net/…`), a BetterTTV emote of a Twitch chat (`https://cdn.betterttv.net/…`) or a YouTube custom emoji (`https://yt3.ggpht.com/…`); null for text. Standard emoji are text.',
      ),
    ),
  },
  'One part of a message: text, or an emote.',
);

const chatMessageNode = obj(
  {
    id: str('Unique id of the message.'),
    platform: oneOf(chatPlatformValues, {
      description: 'Where the message was written.',
      since: '2.22',
    }),
    channel: str(
      'The chat the message was sent to, as `chatSource` names it: a Twitch channel (lowercase, without `#`), or a YouTube source (`@handle` in lowercase, a channel id `UC…`, or a video id).',
    ),
    user: str(
      'The sender: a Twitch login name (lowercase), or the YouTube channel id of the sender (`UC…`).',
    ),
    displayName: str('Name of the sender as the platform shows it.'),
    color: nullable(
      str({
        description: "Colour of the sender's name; null when unset (always on YouTube).",
        unit: 'color',
      }),
    ),
    badges: list(
      str(
        'A badge: `broadcaster`, `moderator`, `vip`, `subscriber`, `partner`, … on Twitch; `broadcaster` (the channel owner), `moderator`, `member`, `verified` on YouTube.',
      ),
      'Badges of the sender in this chat.',
    ),
    fragments: list(fragmentNode, 'The message as text and emotes, in order.'),
    isAction: bool('Sent with `/me` on Twitch: shown in the colour of the name.'),
    sentAt: num({ description: 'When the platform received the message.', unit: 'unix-ms' }),
    amount: nullable(
      str({
        description:
          'A paid message: the amount of a YouTube Super Chat or Super Sticker as YouTube shows it (`$5.00`, `€2.00`); null for other messages.',
        since: '2.22',
      }),
    ),
  },
  'A chat message.',
);

const youtubeSourceNode = obj(
  {
    source: str(
      'The source as `chatSource` names it: `@handle` in lowercase, a channel id `UC…`, or a video id.',
    ),
    status: oneOf(
      youtubeChatStatusValues,
      'connecting: Racelink is looking the source up or opening its chat; live: Racelink reads the chat of at least one broadcast; offline: the channel is not live, or the broadcast ended or has no chat; notFound: there is no such channel or video; error: YouTube cannot be reached, Racelink keeps trying.',
    ),
    channelName: nullable(str('Name of the channel; null until known.')),
    broadcasts: list(
      obj(
        {
          videoId: str('The video id of the broadcast.'),
          title: nullable(str('Title of the broadcast; null when unknown.')),
        },
        'A live broadcast.',
      ),
      'The broadcasts whose chat Racelink reads: the newest three live on a channel, or the one broadcast named.',
    ),
  },
  'A YouTube channel or broadcast a chat overlay names.',
);

/** Stream data of the streamer; the same in every game. Published at ~4 Hz. */
export const streamNode = obj(
  {
    chat: obj(
      {
        channels: list(
          str('A Twitch channel, lowercase.'),
          'Twitch channels whose chat Racelink reads: those named by chat overlays and by text settings with the twitchChannel role.',
        ),
        connected: bool('Racelink is connected to the Twitch chat.'),
        rooms: list(
          obj(
            {
              channel: str('The Twitch channel, lowercase.'),
              slowSeconds: int({
                description: 'Slow mode: seconds between two messages of a viewer; 0 when off.',
                unit: 'seconds',
              }),
              followersOnlyMinutes: nullable(
                int({
                  description:
                    'Followers-only mode: minutes a viewer must have followed (0: any follower); null when off.',
                  unit: 'count',
                }),
              ),
              subscribersOnly: bool('Only subscribers can write.'),
              emoteOnly: bool('Only emotes can be written.'),
            },
            'The chat modes of a channel.',
          ),
          'The chat modes of each Twitch channel read.',
        ),
        youtube: list(youtubeSourceNode, {
          description:
            'YouTube sources whose chat Racelink reads: those named by chat overlays and by text settings with the youtubeChannel role.',
          since: '2.22',
        }),
        messages: list(
          chatMessageNode,
          'The latest chat messages, oldest first: at most 50 of each YouTube source and 50 of Twitch.',
        ),
      },
      'Twitch and YouTube chat, read anonymously: Racelink can read but not write.',
    ),
  },
  {
    description:
      'The stream around the race, the same in every game: the Twitch and YouTube chats chat overlays name.',
    games: everyGame,
    since: '2.6',
  },
);

export type StreamTelemetry = Infer<typeof streamNode>;
export type ChatMessage = StreamTelemetry['chat']['messages'][number];
export type YoutubeChatSource = StreamTelemetry['chat']['youtube'][number];

import { SermonStatus, Translation } from '@app/contracts';
import { SERMON_SEARCH_VECTOR_SQL } from '../constants/sermon-search-vector-sql.constant.js';
import dataSource from '../data-source/data-source.js';
import { SermonMarkEntity } from '../entities/sermon-mark.entity.js';
import { SermonPointEntity } from '../entities/sermon-point.entity.js';
import { SermonQuoteEntity } from '../entities/sermon-quote.entity.js';
import { SermonTakeawayEntity } from '../entities/sermon-takeaway.entity.js';
import { SermonVerseEntity } from '../entities/sermon-verse.entity.js';
import { SermonEntity } from '../entities/sermon.entity.js';
import { UserEntity } from '../entities/user.entity.js';
import type { HighlightRange } from '../types/highlight-range.type.js';
import type { TranscriptSegment } from '../types/transcript-segment.type.js';

const DEMO_EMAIL = 'demo@selah.app';
const ms = (minutes: number, seconds = 0) => (minutes * 60 + seconds) * 1000;

interface SeedPoint {
    text: string;
    aiText: string;
    startMs: number;
    verseRefs?: string[];
    highlights?: HighlightRange[];
}

interface SeedSermon {
    title: string;
    preacher: string;
    church: string;
    series: string | null;
    mainPassage: string;
    recordedAt: string;
    durationMs: number;
    summary: string;
    points: SeedPoint[];
    verses: { ref: string; book: string; chapter: number; display: string; startMs: number; endMs: number }[];
    quotes: { text: string; startMs: number; markedByUser: boolean }[];
    takeaways: { text: string; done: boolean }[];
    marks: { atMs: number; note: string | null }[];
    transcript: TranscriptSegment[];
}

const ABIDE_EDITED_POINT = 'Abiding means daily, unhurried time with God — prayer, Scripture, obedience.';

const SERMONS: SeedSermon[] = [
    {
        title: 'Abide in the Vine',
        preacher: 'Pastor Daniel',
        church: 'Grace Community Church',
        series: 'Life in the Spirit',
        mainPassage: 'John 15:1–11',
        recordedAt: '2026-11-29T10:30:00Z',
        durationMs: ms(42, 10),
        summary:
            "Jesus calls Himself the vine and us the branches. A fruitful life isn't something we produce by effort — it grows naturally when we stay close to Him through prayer, Scripture and obedience, even through seasons of pruning.",
        points: [
            {
                text: 'Jesus is the vine; we are the branches. Our life comes from Him, not from ourselves.',
                aiText: 'Jesus is the vine; we are the branches. Our life comes from Him, not from ourselves.',
                startMs: ms(4, 12),
                verseRefs: ['JHN.15.5'],
            },
            { text: ABIDE_EDITED_POINT, aiText: 'Abiding means spending regular time with God through prayer, Scripture and obedience.', startMs: ms(11, 40) },
            {
                text: 'Fruit comes from staying connected, not from striving harder.',
                aiText: 'Fruit comes from staying connected, not from striving harder.',
                startMs: ms(20, 45),
                highlights: [{ start: 0, end: 35 }],
            },
            {
                text: "Pruning seasons aren't punishment. God cuts back so we can grow more.",
                aiText: "Pruning seasons aren't punishment. God cuts back so we can grow more.",
                startMs: ms(24, 10),
            },
            {
                text: 'The fruit shows up as love, joy and peace in how we treat people.',
                aiText: 'The fruit shows up as love, joy and peace in how we treat people.',
                startMs: ms(27, 5),
                verseRefs: ['GAL.5.22-GAL.5.23'],
            },
        ],
        verses: [
            { ref: 'JHN.15.1-JHN.15.11', book: 'JHN', chapter: 15, display: 'John 15:1–11', startMs: ms(2, 10), endMs: ms(4, 0) },
            { ref: 'JHN.15.5', book: 'JHN', chapter: 15, display: 'John 15:5', startMs: ms(18, 32), endMs: ms(18, 50) },
            { ref: 'GAL.5.22-GAL.5.23', book: 'GAL', chapter: 5, display: 'Galatians 5:22–23', startMs: ms(27, 5), endMs: ms(27, 30) },
        ],
        quotes: [{ text: "Branches don't strain to grow grapes. They just stay attached.", startMs: ms(21, 8), markedByUser: true }],
        takeaways: [
            { text: 'Read John 15 slowly each morning', done: true },
            { text: 'Name one area God may be pruning', done: false },
            { text: 'Show kindness to someone hard to love', done: false },
        ],
        marks: [{ atMs: ms(21, 8), note: null }],
        transcript: [
            {
                startMs: ms(2, 10),
                endMs: ms(4, 0),
                speaker: 'A',
                text: 'Turn with me to John chapter fifteen, verses one through eleven. I am the true vine, and my Father is the husbandman.',
            },
            {
                startMs: ms(4, 12),
                endMs: ms(6, 0),
                speaker: 'A',
                text: 'Jesus is the vine and we are the branches. Our life comes from Him, not from ourselves.',
            },
            {
                startMs: ms(11, 40),
                endMs: ms(13, 0),
                speaker: 'A',
                text: 'Abiding means spending regular time with God, in prayer, in Scripture and in simple obedience.',
            },
            {
                startMs: ms(18, 32),
                endMs: ms(18, 50),
                speaker: 'A',
                text: 'Verse five: I am the vine, ye are the branches. He that abideth in me bringeth forth much fruit.',
            },
            { startMs: ms(20, 45), endMs: ms(21, 8), speaker: 'A', text: 'Fruit comes from staying connected, not from striving harder.' },
            { startMs: ms(21, 8), endMs: ms(21, 20), speaker: 'A', text: "Branches don't strain to grow grapes. They just stay attached." },
            { startMs: ms(24, 10), endMs: ms(25, 0), speaker: 'A', text: "Pruning seasons aren't punishment. God cuts back so that we can grow more." },
            { startMs: ms(27, 5), endMs: ms(27, 30), speaker: 'A', text: 'Galatians five tells us the fruit of the Spirit is love, joy, peace.' },
        ],
    },
    {
        title: 'Grace for the Weary',
        preacher: 'Pastor Daniel',
        church: 'Grace Community Church',
        series: null,
        mainPassage: 'Matthew 11:28–30',
        recordedAt: '2026-11-22T10:30:00Z',
        durationMs: ms(38, 40),
        summary:
            'Jesus invites everyone who is tired and burdened to come to Him for rest. His yoke is easy because He carries the weight with us, and rest begins when we stop proving ourselves and learn from His gentle heart.',
        points: [
            {
                text: 'Jesus invites the weary, not the impressive.',
                aiText: 'Jesus invites the weary, not the impressive.',
                startMs: ms(5, 20),
                verseRefs: ['MAT.11.28-MAT.11.30'],
            },
            { text: 'Rest is a gift we receive, not a reward we earn.', aiText: 'Rest is a gift we receive, not a reward we earn.', startMs: ms(12, 5) },
            { text: 'His yoke is easy because He pulls alongside us.', aiText: 'His yoke is easy because He pulls alongside us.', startMs: ms(19, 30) },
            {
                text: 'Learning from His gentle heart reshapes how we carry our burdens.',
                aiText: 'Learning from His gentle heart reshapes how we carry our burdens.',
                startMs: ms(28, 15),
            },
        ],
        verses: [{ ref: 'MAT.11.28-MAT.11.30', book: 'MAT', chapter: 11, display: 'Matthew 11:28–30', startMs: ms(3, 0), endMs: ms(3, 45) }],
        quotes: [{ text: 'Rest is a gift we receive, not a reward we earn.', startMs: ms(12, 5), markedByUser: false }],
        takeaways: [
            { text: 'Take ten quiet minutes each day to pray Matthew 11:28', done: false },
            { text: 'Hand one burden to God by name', done: false },
        ],
        marks: [],
        transcript: [
            { startMs: ms(3, 0), endMs: ms(3, 45), speaker: 'A', text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.' },
            { startMs: ms(5, 20), endMs: ms(6, 10), speaker: 'A', text: 'Jesus invites the weary, not the impressive.' },
            { startMs: ms(12, 5), endMs: ms(12, 30), speaker: 'A', text: 'Rest is a gift we receive, not a reward we earn.' },
            { startMs: ms(19, 30), endMs: ms(20, 15), speaker: 'A', text: 'His yoke is easy because He pulls alongside us.' },
        ],
    },
];

await dataSource.initialize();
try {
    await dataSource.transaction(async (manager) => {
        const users = manager.getRepository(UserEntity);
        const user =
            (await users.findOneBy({ email: DEMO_EMAIL })) ??
            (await users.save(users.create({ email: DEMO_EMAIL, emailVerifiedAt: new Date(), displayName: 'Demo', translation: Translation.KJV })));

        await manager.getRepository(SermonEntity).delete({ userId: user.id });

        for (const seed of SERMONS) {
            const sermon = await manager.getRepository(SermonEntity).save({
                userId: user.id,
                title: seed.title,
                preacher: seed.preacher,
                church: seed.church,
                series: seed.series,
                mainPassage: seed.mainPassage,
                recordedAt: new Date(seed.recordedAt),
                durationMs: seed.durationMs,
                status: SermonStatus.READY,
                summary: seed.summary,
                summaryAi: seed.summary,
                transcript: seed.transcript,
                sermonStartMs: seed.transcript[0].startMs,
                sermonEndMs: seed.durationMs - ms(2),
            });
            const owned = { sermonId: sermon.id, userId: user.id };
            await manager.getRepository(SermonPointEntity).save(
                seed.points.map((point, i) => ({
                    ...owned,
                    position: i + 1,
                    text: point.text,
                    aiText: point.aiText,
                    startMs: point.startMs,
                    verseRefs: point.verseRefs ?? [],
                    highlights: point.highlights ?? [],
                    editedAt: point.text === point.aiText ? null : new Date(seed.recordedAt),
                })),
            );
            await manager.getRepository(SermonVerseEntity).save(seed.verses.map((verse, i) => ({ ...owned, ...verse, position: i + 1 })));
            await manager.getRepository(SermonQuoteEntity).save(seed.quotes.map((quote) => ({ ...owned, ...quote })));
            await manager.getRepository(SermonTakeawayEntity).save(seed.takeaways.map((takeaway, i) => ({ ...owned, ...takeaway, position: i + 1 })));
            await manager.getRepository(SermonMarkEntity).save(seed.marks.map((mark) => ({ ...owned, ...mark })));
            await manager.query(SERMON_SEARCH_VECTOR_SQL, [sermon.id, user.id]);
        }
        console.log(`Seeded ${SERMONS.length} sermons for ${DEMO_EMAIL} (${user.id})`);
    });
} finally {
    await dataSource.destroy();
}

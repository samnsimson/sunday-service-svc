export const LibraryFilter = {
    HIGHLIGHTS: 'highlights',
} as const;
export type LibraryFilter = (typeof LibraryFilter)[keyof typeof LibraryFilter];

const LIVE_POINTS_TEXT = `(SELECT string_agg(p.text, ' ' ORDER BY p.position) FROM sermon_points p WHERE p.sermon_id = s.id AND p.deleted_at IS NULL)`;
const VERSE_DISPLAYS = `(SELECT string_agg(v.display, ' ') FROM sermon_verses v WHERE v.sermon_id = s.id AND v.deleted_at IS NULL)`;
const TRANSCRIPT_TEXT = `(SELECT string_agg(seg->>'text', ' ') FROM jsonb_array_elements(coalesce(s.transcript, '[]'::jsonb)) seg)`;

export const SERMON_SEARCH_VECTOR_SQL = `
    UPDATE sermons s SET search_vector =
        setweight(to_tsvector('english', coalesce(s.title, '')), 'A') ||
        setweight(to_tsvector('english', concat_ws(' ', s.summary, ${LIVE_POINTS_TEXT}, ${VERSE_DISPLAYS})), 'B') ||
        setweight(to_tsvector('english', concat_ws(' ', s.preacher, s.series, s.church)), 'C') ||
        setweight(to_tsvector('english', coalesce(${TRANSCRIPT_TEXT}, '')), 'D')
    WHERE s.id = $1 AND s.user_id = $2`;

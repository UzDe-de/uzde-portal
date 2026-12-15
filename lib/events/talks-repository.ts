import "server-only";
import { getDb } from "@/lib/db";

export type PublicTalk = {
  id: string;
  title: string;
  description: string;
  starts_at: Date;
  duration_minutes: number;
  guests: { name: string; profile: string }[];
  moderator_name: string;
  moderator_profile: string;
};

export async function getUpcomingTalks(): Promise<PublicTalk[]> {
  const { rows } = await getDb().query<PublicTalk>(`
    SELECT id::text, title, description, starts_at, duration_minutes, COALESCE((SELECT jsonb_agg(jsonb_build_object('name',g.name,'profile',g.profile) ORDER BY g.position) FROM uzde_talks_guests g WHERE g.talk_id=uzde_talks.id),'[]'::jsonb) AS guests, moderator_name, moderator_profile
    FROM uzde_talks
    WHERE enabled AND starts_at > NOW()
    ORDER BY starts_at ASC, id ASC
  `);
  return rows;
}

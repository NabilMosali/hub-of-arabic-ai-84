import { z } from 'zod';

const link = z.string().trim().max(2000).refine(v => !v || /^https:\/\/[^\s]+$/.test(v), 'Use an HTTPS link');
export const teamMemberSchema = z.object({
  name: z.string().trim().min(2).max(100), name_ar: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(150), title_ar: z.string().trim().min(2).max(150),
  description: z.string().max(2000), description_ar: z.string().max(2000),
  image: z.string().trim().max(2000).refine(v => !v || /^https:\/\/[^\s]+$/.test(v) || /^\/[^/\s][^\s]*$/.test(v)),
  linkedin: link, twitter: link, facebook: link,
  email: z.string().trim().max(255).email().or(z.literal('')),
  published: z.boolean(), display_order: z.number().int().min(0).max(10000),
});
export type TeamMemberInput = z.infer<typeof teamMemberSchema>;
export type TeamMember = TeamMemberInput & { id: string };
export const emptyTeamMember: TeamMemberInput = { name: '', name_ar: '', title: '', title_ar: '', description: '', description_ar: '', image: '', linkedin: '', twitter: '', facebook: '', email: '', published: true, display_order: 0 };
import { describe, expect, test } from 'bun:test';
import { emptyTeamMember, teamMemberSchema } from '../src/lib/teamMember';

const member = { ...emptyTeamMember, name: 'Team member', name_ar: 'عضو الفريق', title: 'Consultant', title_ar: 'مستشار' };
describe('Team member persistence validation', () => {
  test('accepts a member for the About team', () => expect(teamMemberSchema.safeParse(member).success).toBe(true));
  test('requires member names', () => expect(teamMemberSchema.safeParse({ ...member, name: '' }).success).toBe(false));
  test('requires job titles', () => expect(teamMemberSchema.safeParse({ ...member, title_ar: '' }).success).toBe(false));
  test('blocks executable social URLs', () => expect(teamMemberSchema.safeParse({ ...member, linkedin: 'javascript:alert(1)' }).success).toBe(false));
  test('preserves hidden status', () => expect(teamMemberSchema.parse({ ...member, published: false }).published).toBe(false));
});
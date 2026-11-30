const test = require('node:test');
const assert = require('node:assert/strict');
const { literalSearch, pagination } = require('../src/utils/searchInput');
const { clistContest } = require('../src/services/externalContestService');
const { profileUrl } = require('../src/services/developerProviders');
const { runCodeStandalone } = require('../src/services/jdoodleService');

test('literal search and pagination constrain query inputs', () => {
  const input = 'array.*[test]';
  const regex = new RegExp(literalSearch(input));
  assert.equal(regex.test(input), true);
  assert.equal(regex.test('array test'), false);
  assert.equal(literalSearch({ $ne: '' }), '');
  assert.deepEqual(pagination('10000', '10000', 20), [1000, 100]);
  assert.deepEqual(pagination('-1', '0', 20), [1, 20]);
});

test('contest feed mapping requires a supported HTTPS host and valid dates', () => {
  const fixture = { id: 1, event: 'Contest', href: 'https://leetcode.com/contest/example/',
    start: '2026-12-01T13:00:00', end: '2026-12-01T14:30:00' };
  assert.deepEqual(clistContest(fixture), {
    id: 'clist-1', title: 'Contest', platform: 'LeetCode', start: Date.parse('2026-12-01T13:00:00Z'),
    end: Date.parse('2026-12-01T14:30:00Z'), url: fixture.href
  });
  assert.equal(clistContest({ ...fixture, href: 'https://leetcode.com.example.org/contest' }), null);
  assert.equal(clistContest({ ...fixture, href: 'javascript:alert(1)' }), null);
  assert.equal(clistContest({ ...fixture, end: fixture.start }), null);
});

test('new profile platforms use fixed HTTPS profile URLs', () => {
  assert.equal(profileUrl('code360', 'sample_user'), 'https://www.naukri.com/code360/profile/sample_user');
  assert.equal(profileUrl('interviewbit', 'sample-user'), 'https://www.interviewbit.com/profile/sample-user');
  assert.equal(profileUrl('github', '../x'), null);
});

test('JDoodle rejects invalid input before contacting the provider', async () => {
  await assert.rejects(runCodeStandalone('x'.repeat(100001), 'python'), { statusCode: 400 });
  await assert.rejects(runCodeStandalone('print(1)', 'python', { data: 'x' }), { statusCode: 400 });
});

test('resume updates retain nested fields and pin ownership to the authenticated account', async context => {
  const { Types } = require('mongoose');
  const Resume = require('../src/models/Resume');
  const { saveResume } = require('../src/controllers/resumeBuilderController');
  const owner = new Types.ObjectId();
  const id = new Types.ObjectId().toHexString();
  const personalInfo = { fullName: 'Fixture' };
  const skills = { languages: ['JavaScript'] };
  context.mock.method(Resume, 'findOneAndUpdate', async (filter, update) => {
    assert.deepEqual(filter, { _id: id, userId: owner });
    assert.deepEqual(update, { $set: { personalInfo, skills } });
    return { _id: id };
  });
  const response = { status(code) { assert.equal(code, 200); return this; }, json(data) { assert.equal(data.success, true); } };
  await saveResume({ user: { _id: owner }, body: { id, personalInfo, skills, userId: 'foreign', $unset: { userId: true } } }, response, error => { throw error; });
});

test('internal contest registration atomically adds only the authenticated user', async context => {
  const { Types } = require('mongoose');
  const Contest = require('../src/models/Contest');
  const { registerForContest } = require('../src/controllers/contestController');
  const owner = new Types.ObjectId();
  const id = new Types.ObjectId().toHexString();
  context.mock.method(Contest, 'findOneAndUpdate', (filter, update) => {
    assert.equal(filter._id, id);
    assert.deepEqual(update, { $addToSet: { participants: owner } });
    assert.ok(filter.endTime.$gt instanceof Date);
    return { populate: async () => ({ _id: id, participants: [owner], problems: [], startTime: new Date(Date.now() + 5000), endTime: new Date(Date.now() + 10000) }) };
  });
  const response = { status(code) { assert.equal(code, 200); return this; }, json(data) {
    assert.equal(data.contest.registered, true);
    assert.equal(data.contest.participantCount, 1);
    assert.equal(Object.hasOwn(data.contest, 'participants'), false);
  } };
  await registerForContest({ user: { _id: owner }, params: { id } }, response, error => { throw error; });
});

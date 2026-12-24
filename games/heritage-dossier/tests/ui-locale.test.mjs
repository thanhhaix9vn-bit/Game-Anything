import test from 'node:test';
import assert from 'node:assert/strict';
import '../game/ui-locale.js';
import '../game/content.js';

test('Vietnamese UI is default and English can be selected independently', () => {
  const locale = globalThis.HeritageLocale.create();
  const content = JSON.stringify(globalThis.HeritageContent);
  assert.equal(locale.language, 'vi');
  assert.equal(locale.text('Submit finding'), 'Nộp nhận định');
  locale.setLanguage('en');
  assert.equal(locale.text('Submit finding'), 'Submit finding');
  assert.equal(JSON.stringify(globalThis.HeritageContent), content);
});
test('unsupported locales fall back without translating source content', () => {
  const locale = globalThis.HeritageLocale.create('fr');
  locale.setLanguage('fr');
  assert.equal(locale.language, 'vi');
  const source = globalThis.HeritageContent.cards['U6-K01'].text;
  assert.equal(locale.text(source), source);
});
test('feedback language can differ from interface and content', () => {
  const locale = globalThis.HeritageLocale.create('en', 'vi');
  assert.equal(locale.text('Submit finding'), 'Submit finding');
  assert.equal(locale.feedback('Natural alone leaves out the old temple.'), 'Chỉ chọn tự nhiên sẽ bỏ sót ngôi đền cổ.');
  locale.setLanguage('vi');
  locale.setFeedbackLanguage('en');
  assert.equal(locale.feedbackLanguage, 'en');
  assert.equal(locale.text('Submit finding'), 'Nộp nhận định');
});

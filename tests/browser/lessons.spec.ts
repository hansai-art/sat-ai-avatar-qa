import {test,expect} from '@playwright/test';
import fs from 'node:fs';
const info=JSON.parse(fs.readFileSync('dist/build-info.json','utf8'));
test.beforeEach(()=>test.skip(info.mode!=='production','單元導覽只在正式題庫驗收'));

test('單元導覽索引列出 48 個單元並連到各單元頁',async({page})=>{
  await page.goto('lessons/');
  await expect(page.getByRole('heading',{level:1})).toHaveText('課程單元導覽');
  await expect(page.locator('.lesson-index-list a')).toHaveCount(48);
  await page.locator('.lesson-index-list a',{hasText:'C2-3'}).click();
  await expect(page).toHaveURL(/\/lessons\/ch02-03\/$/);
  await expect(page.getByRole('heading',{level:1})).toContainText('DRIP');
});

test('單元頁有學習成果，講義檔名，同學問過的問題與前後單元，沒有付費連結',async({page})=>{
  await page.goto('lessons/ch02-03/');
  await expect(page.locator('.outcome-list li').first()).toBeVisible();
  await expect(page.locator('.handout-list code').first()).toContainText('1-貼上版-DRIP規劃顧問');
  await expect(page.locator('.guide-questions .question-card').first()).toBeVisible();
  await expect(page.locator('.guide-nav-link')).toHaveCount(2);
  const html=await page.content();
  expect(html).not.toContain('drive.google.com');
  await page.locator('.guide-nav-next').click();
  await expect(page).toHaveURL(/\/lessons\/ch02-04\/$/);
});

test('問題頁的回課程對照連到單元導覽，章節頁小節標題也有入口',async({page})=>{
  await page.goto('questions/qa-000076/');
  const link=page.locator('.lesson-reference a[href*="/lessons/ch02-03/"]');
  await expect(link).toBeVisible();
  await page.goto('chapters/ch02/');
  await expect(page.locator('.lesson-guide-link').first()).toHaveAttribute('href',/\/lessons\/ch02-/);
});

test('搜尋 DRIP 會在問題下方帶出相關單元，搜不到的詞不顯示單元區',async({page})=>{
  await page.goto('./?q=DRIP');
  await expect(page.locator('#result-list .question-card').first()).toBeVisible();
  await expect(page.locator('#lesson-matches')).toBeVisible();
  await expect(page.locator('#lesson-match-list .lesson-match').first()).toContainText('C2-3');
  await page.goto('./?q='+encodeURIComponent('木星香蕉火箭'));
  await expect(page.locator('#search-message')).toBeVisible();
  await expect(page.locator('#lesson-matches')).toBeHidden();
});

test('課程更新頁與 AI 匯出檔都在，匯出只含公開欄位',async({page})=>{
  await page.goto('updates/');
  await expect(page.getByRole('heading',{level:1})).toHaveText('開課後的課程更新');
  const exported=await (await page.request.get('qa-export.json')).json();
  expect(exported.counts).toEqual({questions:info.searchableIds.length,lessons:48});
  expect(exported.questions[0]).toHaveProperty('instructorReplies');
  const raw=JSON.stringify(exported);
  for(const banned of ['sourceRefs','recordId','askedBy','editorialNotes','drive.google.com'])expect(raw).not.toContain(banned);
  const llms=await (await page.request.get('llms.txt')).text();
  expect(llms).toContain('qa-export.json');
  expect(llms).toContain('/lessons/ch09-03/');
  const sitemap=await (await page.request.get('sitemap.xml')).text();
  expect(sitemap).toContain('/lessons/ch01-03/');
  expect(sitemap).toContain('/updates/');
});

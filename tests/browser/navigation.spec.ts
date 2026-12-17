import {test,expect} from '@playwright/test';
import fs from 'node:fs';
const info=JSON.parse(fs.readFileSync('dist/build-info.json','utf8'));
test.beforeEach(()=>test.skip(info.mode!=='production','正式題庫導覽驗收'));

test('首頁只有十題，搜尋收起入口與排序並把結果移入視窗',async({page})=>{
 await page.goto('./');await expect(page.locator('#starter-questions .question-card')).toHaveCount(10);
 await expect(page.locator('#all-questions')).toBeHidden();await expect(page.getByRole('link',{name:`看全部 ${info.searchableIds.length} 題`})).toHaveAttribute('href',/questions\/$/);
 await page.getByLabel('搜尋問題',{exact:true}).fill('token');await page.getByRole('button',{name:'搜尋',exact:true}).click();
 await expect(page.locator('#result-list .question-card').first()).toBeVisible();await page.evaluate(()=>document.fonts.ready);
 await expect(page.locator('.browse-entries')).toBeHidden();await expect(page.locator('.browse-switch')).toBeHidden();await expect(page.locator('#starter-questions')).toBeHidden();
 expect((await page.locator('#result-list .question-card').first().boundingBox())!.y).toBeLessThan(350);await expect(page.getByLabel('搜尋問題',{exact:true})).toBeInViewport();
 await page.getByLabel('搜尋問題',{exact:true}).fill('');await page.getByRole('button',{name:'搜尋',exact:true}).click();
 await expect(page.locator('.browse-entries')).toBeVisible();await expect(page.locator('.browse-switch')).toBeHidden();await expect(page.locator('#starter-questions .question-card')).toHaveCount(10);await expect(page.locator('#all-questions')).toBeHidden();
});
for(const query of ['沒反應','沒回應','不回','卡住','當掉','跑不動','轉圈圈'])test('口語同義詞：'+query,async({page})=>{
 await page.goto('./?q='+encodeURIComponent(query));await expect(page.locator('#result-list [data-question-id="qa-000054"]')).toBeVisible();
});
test('零結果提供可執行的換說法與留言入口',async({page})=>{
 await page.goto('./?q='+encodeURIComponent('木星香蕉火箭'));await expect(page.locator('#search-message')).toContainText('換個說法試試');
 await expect(page.locator('#search-message .answer-link')).toHaveAttribute('href','https://sat.cool/course/201/comment');
 await page.locator('.search-suggestions').getByRole('button',{name:'沒回應',exact:true}).click();
 await expect(page.locator('#result-list [data-question-id="qa-000054"]')).toBeVisible();await expect(page.getByLabel('搜尋問題',{exact:true})).toHaveValue('沒回應');
});
test('未解決提示先看相似問題，並展開可複製求助格式，不假裝已送出',async({page,context})=>{
 await context.grantPermissions(['clipboard-read','clipboard-write']);await page.goto('questions/qa-000001/');
 await expect(page.locator('#feedback-help')).toBeHidden();await page.locator('#feedback-no').click();
 await expect(page.locator('#feedback-help')).toBeVisible();await expect(page.locator('#feedback-status')).toContainText('相似問題');await expect(page.locator('#feedback-help .related-links')).toHaveCount(0);
 await expect(page.locator('#feedback-template')).toHaveValue(/BotFather[\s\S]*作業系統與版本：[\s\S]*做到第幾步：[\s\S]*錯誤訊息/);
 await page.locator('#copy-question').click();await expect(page.locator('#feedback-status')).toContainText('已複製');
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('questions/qa-000001/');
 await expect(page.locator('#feedback-help')).toContainText('這裡不會送出回饋');await expect(page.locator('.lesson-reference')).toContainText('1-5');
 await page.locator('#feedback-yes').click();await expect(page.locator('#feedback-help')).toBeHidden();await expect(page.locator('#feedback-status')).toContainText('不會送出資料');
});
test('章節具名，教材在手機選單，停止記錄閱讀章節',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('./');
 await page.evaluate(()=>localStorage.setItem('qa-last-chapter','ch02'));await page.goto('chapters/ch02/');
 expect(await page.evaluate(()=>localStorage.getItem('qa-last-chapter'))).toBeNull();
 await page.goto('./');await expect(page.locator('#continue-learning')).toHaveCount(0);await expect(page.locator('.quick-help')).toHaveCount(0);
 await expect(page.getByText('你卡在哪一步？',{exact:true})).toHaveCount(0);
 await expect(page.getByText('找到問題，點開就有解法。',{exact:true})).toHaveCount(0);
 await page.locator('.mobile-menu summary').click();await expect(page.getByRole('navigation',{name:'手機主選單'}).getByRole('link',{name:'回到課程'})).toHaveAttribute('href','https://sat.cool/classroom/201');await expect(page.getByRole('navigation',{name:'手機主選單'}).getByRole('link',{name:'講師與課程'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await expect(page.getByRole('navigation',{name:'手機主選單'}).getByRole('link',{name:'教材與範例'})).toHaveAttribute('href',/questions\/qa-000015\/$/);
 await page.locator('.mobile-menu summary').click();await page.reload();expect(await page.evaluate(()=>localStorage.getItem('qa-last-chapter'))).toBeNull();
 await expect(page.locator('#starter-questions .faq-meta').first()).toContainText('第 1 章・');
});

test('首頁精選看完答案返回，仍留在原本閱讀位置',async({page})=>{
 await page.goto('./');await page.evaluate(()=>document.fonts.ready);const card=page.locator('#starter-questions .question-card').nth(7);await card.scrollIntoViewIfNeeded();const y=await page.evaluate(()=>scrollY);
 await card.locator('a').click();await page.locator('#back-to-search').click();await expect(page.locator('#starter-questions')).toBeVisible();await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(y-80);
});

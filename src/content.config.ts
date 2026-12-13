import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { questionSchema, lessonSchema } from './lib/schema.mjs';

const questions = defineCollection({
  loader: glob({base:process.env.BUILD_MODE==='demo'?'./tests/fixtures/questions':'./src/content/questions',pattern:'**/*.md',generateId:({entry})=>entry.replace(/\.md$/,'')}),
  schema: questionSchema,
});
// 單元導覽沒有私人資料，示範模式與正式模式都用同一份。
const lessons = defineCollection({
  loader: glob({base:'./src/content/lessons',pattern:'**/*.md',generateId:({entry})=>entry.replace(/\.md$/,'')}),
  schema: lessonSchema,
});
export const collections = {questions, lessons};

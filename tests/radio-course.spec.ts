import { expect, test } from '@playwright/test';
import es from '../messages/es.json';

const COURSE = '/es/radio';
const LESSON_BASE = `${COURSE}/lecciones`;
const RESOURCES = ['laboratory', 'bands', 'glossary', 'sources'] as const;
const CHAPTERS = ['a-electricidad', 'b-modulacion-equipos', 'c-antenas-propagacion', 'd-reglamento'] as const;

test.beforeEach(async ({ page }) => {
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: null } }));
});

test('course home leads to the four syllabus blocks and the reference pages', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(COURSE);
  await expect(page.locator('[data-app-ready="true"]')).toBeVisible();
  await expect(page.getByTestId('radio-course-home')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Electricidad para radioaficionados');
  const blocks = page.getByTestId('radio-lesson-list');
  for (const chapter of CHAPTERS) await expect(blocks.locator(`a[href="${COURSE}/${chapter}"]`)).toHaveCount(1);
  await expect(page.getByTestId('radio-resource-list').getByRole('link')).toHaveCount(4);
  await page.getByRole('link', { name: 'Empezar por el bloque A →' }).click();
  await expect(page).toHaveURL(`${COURSE}/a-electricidad`);
  expect(errors).toEqual([]);
});

test('the study navigation lists blocks, tools and references once each', async ({ page }) => {
  await page.goto(`${COURSE}/a-electricidad`);
  const navigation = page.getByRole('navigation', { name: 'Contenido de Radioaficionado', exact: true }).first();
  for (const chapter of [...CHAPTERS, 'programa', 'practica']) {
    await expect(navigation.locator(`a[href="${COURSE}/${chapter}"]`)).toHaveCount(1);
  }
  for (const id of RESOURCES) await expect(navigation.locator(`a[href="${LESSON_BASE}/${id}"]`)).toHaveCount(1);
});

test('lesson pages that were merged into the syllabus redirect to it', async ({ request }) => {
  for (const [lesson, destination] of [
    ['voltage', `${COURSE}/a-electricidad`],
    ['parallel', `${COURSE}/a-electricidad`],
    ['waves', `${COURSE}/a-electricidad`],
    ['propagation', `${COURSE}/c-antenas-propagacion`],
    ['morse', `${COURSE}/morse`],
    ['practice', `${COURSE}/practica`],
  ]) {
    const response = await request.get(`${LESSON_BASE}/${lesson}`, { maxRedirects: 0 });
    expect([307, 308]).toContain(response.status());
    expect(new URL(response.headers().location, response.url()).pathname).toBe(destination);
  }
});

test('reference pages have their own route, metadata and a way back', async ({ page, request }) => {
  for (const resource of RESOURCES) {
    await page.goto(`${LESSON_BASE}/${resource}`);
    await expect(page.locator('#radio-page-title')).toHaveText(es.RadioCourse.pages[resource].title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/es/radio/lecciones/${resource}$`));
    await expect(page.getByRole('link', { name: es.RadioCourse.backToCourse, exact: true }).first()).toBeVisible();
  }
  expect((await request.get(`${LESSON_BASE}/not-a-chapter`)).status()).toBe(404);
});

test('legacy chapter bookmarks resolve to the corresponding page', async ({ page }) => {
  for (const [hash, path] of [
    ['concepts', `${COURSE}/a-electricidad`], ['practice', `${COURSE}/practica`],
    ['laboratory', `${LESSON_BASE}/laboratory`], ['glossary', `${LESSON_BASE}/glossary`],
  ]) {
    await page.goto(`${COURSE}#${hash}`);
    await expect(page).toHaveURL(new RegExp(`${path}(#.*)?$`));
  }
});

test('the course keeps the official program and its chapter references accessible', async ({ page }) => {
  await page.goto(COURSE);
  await page.getByTestId('hub-group-exam').locator(`a[href="${COURSE}/programa"]`).click();
  await expect(page).toHaveURL(`${COURSE}/programa`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Radioaficionado, de cero a la licencia');
  await expect(page.locator(`main a[href="${COURSE}/a-electricidad"]:visible`).first()).toBeVisible();
  await page.locator(`main a[href="${COURSE}/morse"]:visible`).first().click();
  await expect(page).toHaveURL(`${COURSE}/morse`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Código Morse');
});

test('exam questions hide their answer until it is asked for', async ({ page }) => {
  await page.goto(`${COURSE}/a-electricidad`);
  const bank = page.locator('details').filter({ hasText: 'preguntas del banco' });
  await bank.locator('summary').click();
  const first = bank.locator('ol > li').first();
  await expect(first.getByText('Capacitor', { exact: true })).toBeHidden();
  await first.getByRole('button', { name: 'Mostrar respuesta' }).click();
  await expect(first.getByText('Capacitor', { exact: true })).toBeVisible();
  await first.getByRole('button', { name: 'Ocultar respuesta' }).click();
  await expect(first.getByText('Capacitor', { exact: true })).toBeHidden();
  await bank.getByRole('button', { name: 'Mostrar todas' }).click();
  await expect(bank.getByRole('button', { name: 'Ocultar respuesta' }).first()).toBeVisible();
});

test('old course URLs redirect to the recovered index and standalone pages', async ({ page, request }) => {
  const oldBase = '/es/workbench/radio-basics';
  for (const [oldPath, destination] of [
    [oldBase, COURSE],
    [`${oldBase}/bands`, `${LESSON_BASE}/bands`],
  ]) {
    const response = await request.get(oldPath, { maxRedirects: 0 });
    expect([307, 308]).toContain(response.status());
    expect(new URL(response.headers().location, response.url()).pathname).toBe(destination);
    await page.goto(oldPath);
    await expect(page).toHaveURL(destination);
  }
  await expect(page.getByTestId('radio-band-spectrum')).toBeVisible();
});

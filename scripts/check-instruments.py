"""Optional browser regression checks for the four DOM/SVG instruments.

Run against a local Vite preview (see docs/LESSON_QA.md). The Python Playwright
package and browser are development-only, not application dependencies.
"""
import argparse
from playwright.sync_api import expect, sync_playwright


def click(page, name, exact=True):
    page.get_by_role('button', name=name, exact=exact).click()


def see(page, value):
    expect(page.get_by_text(value, exact=True).first).to_be_visible()


def missions(page, count=3, timeout=8000):
    expect(page.get_by_role('img', name=f'{count} of 3 complete')).to_be_visible(timeout=timeout)


def date_lookup(page, year, month, day):
    for field, value in [('Year', year), ('Month', month), ('Day', day)]:
        page.get_by_role('textbox', name=field).fill(str(value))
    click(page, 'Go')


def lesson02(page, base):
    page.goto(f'{base}/lesson/02')
    for _ in range(3):
        click(page, 'Back one day')
    missions(page, 0)
    date_lookup(page, -3113, 8, 11)
    missions(page, 1)  # Epoch is 4 Ajaw.
    for _ in range(3):
        click(page, 'Forward one day')
    click(page, 'Forward 260 days')
    missions(page)
    see(page, 'Only the Tzolk’in name repeats.')

    click(page, "Haab' · 365 days")
    date_lookup(page, -3113, 8, 11)
    for _ in range(12):
        click(page, 'Forward one day')
    see(page, "Seating of Wayeb'")
    missions(page, 2)
    click(page, 'Forward 365 days')
    missions(page)
    see(page, 'Only the Haab’ name repeats.')

    # Playback in one topic must not satisfy another topic's mission.
    page.get_by_role('combobox', name='Speed in days per second').select_option('60')
    click(page, 'Play')
    page.wait_for_timeout(750)
    click(page, 'Calendar Round · 18,980')
    click(page, 'Forward one day')
    missions(page, 0)
    date_lookup(page, 2012, 12, 21)
    see(page, '13.0.0.0.0')
    click(page, 'Forward 18,980 days')
    missions(page, 2)
    see(page, "Before: 4 Ajaw · 3 K'ank'in")
    see(page, "After: 4 Ajaw · 3 K'ank'in")
    click(page, 'Play')
    missions(page, timeout=10000)
    click(page, 'Pause')

    date_lookup(page, '', 12, 21)
    expect(page.get_by_role('alert')).to_be_visible()
    date_lookup(page, 2024, 2, 30)
    expect(page.get_by_role('alert')).to_be_visible()
    date_lookup(page, 2024, 2, 29)
    see(page, '29 Feb 2024')
    expect(page.get_by_role('alert')).to_have_count(0)
    date_lookup(page, -3113, 8, 11)
    see(page, '0.0.0.0.0')
    expect(page.get_by_role('button', name='Back one day')).to_be_disabled()
    see(page, '11 Aug 3114 BCE')
    print('02: nine missions, recurrence, leap day and epoch passed')


def lesson03(page, base):
    page.goto(f'{base}/lesson/03')
    field = page.get_by_role('textbox', name='Type a number (0–7,999)')
    for invalid in ['', '9999']:
        field.fill(invalid)
        field.press('Enter')
        expect(field).to_have_attribute('aria-invalid', 'true')
        see(page, 'Enter a whole number from 0 to 7,999.')
    field.fill('42')
    field.press('Enter')
    expect(field).to_have_attribute('aria-invalid', 'false')
    see(page, '42')
    missions(page, 1)
    click(page, '20')
    click(page, '400')
    missions(page)
    click(page, 'The Long Count')
    click(page, '12.19.19.17.19')
    click(page, "Add one K'in")
    see(page, '13.0.0.0.0')
    expect(page.get_by_role('status')).to_contain_text('Carry:')
    for _ in range(18):
        click(page, 'Add one Winal')
    click(page, 'Today')
    missions(page)
    click(page, 'Dates in stone')
    click(page, 'Chiapa de Corzo, Stela 2', exact=False)
    click(page, 'Pakal — birth', exact=False)
    click(page, 'Pakal — death', exact=False)
    see(page, 'Pakal’s lifetime')
    missions(page)
    print('03: nine missions, numeral validation, carry and Pakal dates passed')


def lesson04(page, base):
    page.goto(f'{base}/lesson/04')
    click(page, 'Max east')
    click(page, 'Inferior')
    see(page, 'Aligned with the Sun · day 0 of 583.9')
    page.get_by_role('combobox', name='Speed in days per second').select_option('120')
    click(page, 'Play')
    missions(page, timeout=10000)
    click(page, 'Pause')
    click(page, 'Five cycles, eight years')
    page.get_by_role('slider').fill('3')
    click(page, '5 = 8 years')
    click(page, 'Draw the star')
    expect(page.get_by_role('button', name='Draw the star')).to_be_visible(timeout=9000)
    missions(page)
    click(page, 'The Dresden table')
    for cycles in ['5', '13', '65']:
        click(page, cycles)
    missions(page)
    expect(page.get_by_text('Both are zero', exact=False)).to_be_visible()
    print('04: nine missions, Venus cycle, star and Dresden return passed')


def lesson05(page, base):
    page.goto(f'{base}/lesson/05')
    click(page, 'June solstice')
    click(page, 'Chichén Itzá', exact=False)
    page.get_by_role('slider', name='Horizon height (hills, trees)', exact=False).fill('2')
    missions(page)
    click(page, 'The E-Group test')
    click(page, 'March equinox')
    click(page, 'Dec solstice')
    page.get_by_role('slider', name='Date', exact=False).fill('130')
    missions(page)
    click(page, 'Zenith days')
    click(page, 'Zenith day 2')
    page.get_by_role('slider', name='Latitude', exact=False).fill('25')
    click(page, 'Copán', exact=False)
    missions(page)
    print('05: nine missions, E-Group and zenith controls passed')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default='http://127.0.0.1:4173')
    parser.add_argument('--chromium-executable', help='Optional custom Chromium executable')
    parser.add_argument('--no-sandbox', action='store_true', help='Only for sandboxed CI hosts')
    args = parser.parse_args()
    base = args.url.rstrip('/')
    launch_args = ['--no-sandbox'] if args.no_sandbox else []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=args.chromium_executable, headless=True, args=launch_args
        )
        try:
            page = browser.new_page(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            for test in [lesson02, lesson03, lesson04, lesson05]:
                test(page, base)
            for width, height in [(960, 540), (1024, 768), (1280, 720)]:
                page.set_viewport_size({'width': width, 'height': height})
                for number in range(2, 6):
                    page.goto(f'{base}/lesson/{number:02}')
                    expect(page.get_by_role('heading', level=1)).to_be_visible()
                    expect(page.get_by_role('navigation', name='Lesson topics')).to_be_visible()
                    expect(page.locator('main')).to_be_visible()
            page.set_viewport_size({'width': 959, 'height': 540})
            page.goto(f'{base}/lesson/03')
            expect(page.get_by_role('heading', name='Screen size not supported')).to_be_visible()
            assert not errors, errors
            print('All 36 missions, viewport smoke checks and minimum-size guard passed; no page errors.')
        finally:
            browser.close()


if __name__ == '__main__':
    main()

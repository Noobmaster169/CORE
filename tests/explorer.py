import os
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as project, sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1360,'height':940})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(Path('.core/index.html').resolve().as_uri())
    page.set_default_timeout(2500)
    for width in [390, 840, 1360]:
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.body.scrollWidth<=window.innerWidth')
        if width<1000:
            fit=page.locator('section:visible .fit + label')
            assert page.locator('section:visible .canvas').evaluate('d=>d.scrollWidth<=d.clientWidth')
            fit.click()
            assert page.locator('section:visible .fit').is_checked()
            fit.click()
        for target in ('engine','engine.graph','engine.graph.diagram','engine',
                       'engine.render','engine.render.svg','core','agent','agent.investigate','core',
                       'engine','engine.publisher','core'):
            page.locator('section:visible a[href="#node-'+target+'"]').first.click()
            assert page.locator('section:visible').count()==1
            assert page.locator('section:visible').get_attribute('id')=='node-'+target
            assert page.locator('section:visible svg .edge').count()>0
            assert page.evaluate('document.body.scrollWidth<=window.innerWidth')
        page.locator('section:visible a[href="#node-engine"]').click()
        engine=page.locator('section:visible')
        engine.locator('label',has_text='Missing part').click()
        assert 'unknown ID' in engine.locator('.result:visible').inner_text()
        assert engine.locator('a[href="#node-engine.render"] .box').evaluate("el=>getComputedStyle(el).opacity")=='0.19'
        engine.locator('label',has_text='All paths').click()
        assert engine.locator('.result:visible').count()==0
        engine.locator('label',has_text='Manual edit').click()
        part=engine.locator('a[aria-label="Expand Publication"]')
        part.scroll_into_view_if_needed()
        position=engine.evaluate('s=>s.scrollTop')
        part_y=part.bounding_box()['y']
        part.click()
        page.locator('section:visible .collapse').click()
        assert engine.get_attribute('id')=='node-engine'
        assert engine.evaluate('s=>s.scrollTop')==position
        assert abs(part.bounding_box()['y']-part_y)<1
        assert 'Keep their correction' in engine.locator('.result:visible').inner_text()
        engine.locator('label',has_text='All paths').click()
        for section in page.locator('section').all():
            page.evaluate('(id)=>{location.hash=id}', section.get_attribute('id'))
            assert section.is_visible()
            assert section.evaluate("""s=>Array.from(s.querySelectorAll('.box')).every(box=>{
              const bounds=box.querySelector('g').getBoundingClientRect()
              return Array.from(box.querySelectorAll('text')).every(text=>{
                const r=text.getBoundingClientRect()
                return r.left>=bounds.left && r.right<=bounds.right && r.top>=bounds.top && r.bottom<=bounds.bottom
              })
            })"""), section.get_attribute('id')
        page.evaluate("location.hash='node-core'")
    subprocess.run(['node','tests/walkthroughs.mjs',project],check=True)
    page.goto(Path(project,'.core/explorer.html').as_uri())
    page.set_default_timeout(2000)
    def click(name):
        page.get_by_role('button',name=name,exact=True).click()
    click('Replay a purchase')
    click('Reply lost')
    assert 'one sale' in page.locator('#result').inner_text()
    page.locator('.node').nth(2).click()
    click('Code')
    assert 'UNIQUE' in page.locator('code').inner_text()
    click('Overview')
    page.screenshot(path='/tmp/core-graph.png',full_page=True)
    page.locator('.edge').nth(2).click()
    assert 'pending row' in page.locator('#details').inner_text()
    click('Stop before send')
    assert 'zero sales' in page.locator('#result').inner_text()
    click('Defective control')
    assert '14 units' in page.locator('#result').inner_text()
    page.locator('#search').fill('store.ts')
    click('Plan store')
    click('Behavior')
    assert 'Two equal fills' in page.locator('#details').inner_text()
    for width in [390,800,1280]:
        page.set_viewport_size({'width':width,'height':840})
        assert page.evaluate('document.body.scrollWidth<=window.innerWidth')
    assert not errors,errors
    print('Explorer navigation, handoffs, contrasting cases, code, search and layout passed.')
    browser.close()

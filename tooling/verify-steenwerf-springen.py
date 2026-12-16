"""Navigate and ride the actual Paardenweide page in Chrome, capturing midair."""
from argparse import ArgumentParser
from base64 import b64decode
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1] / 'dist'
parser = ArgumentParser()
parser.add_argument('--chromium', required=True)
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--url', default='')
parser.add_argument('--no-images',action='store_true',help='Skip visual captures.')
parser.add_argument('--single', action='store_true', help='Repeat only the first jump for animation QA.')
config = parser.parse_args()
config.output.mkdir(parents=True, exist_ok=True)
url = config.url.rstrip('/') or 'http://localhost:4132'
with sync_playwright() as pw:
    chrome = pw.chromium.launch(executable_path=config.chromium, args=[
        '--no-sandbox','--no-zygote','--single-process','--ignore-gpu-blocklist',
        '--in-process-gpu','--disable-dev-shm-usage','--use-gl=angle',
        '--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page = chrome.new_page(viewport={'width':1024,'height':720})
    cdp = page.context.new_cdp_session(page)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script('''
      let queue=[],time=performance.now();
      Object.defineProperty(performance,'now',{value:()=>time});
      requestAnimationFrame=f=>{queue.push(f);return queue.length};
      window.advance=n=>{for(let i=0;i<n;i++){time+=50;let next=queue;queue=[];next.forEach(f=>f(time))}}
    ''')
    if not config.url:
        def serve(route):
            resource=(root/urlparse(route.request.url).path.lstrip('/')).resolve()
            if not resource.is_relative_to(root) or not resource.is_file():
                return route.fulfill(status=404,body='not found')
            route.fulfill(path=resource)
        page.route(url+'/**',serve)

    def spin(n=1):
        page.evaluate('(n)=>advance(n)',n)

    def move(key,n):
        page.keyboard.down(key)
        spin(n)
        page.keyboard.up(key)
        spin()

    def act(key='e'):
        page.keyboard.press(key)
        spin()

    def stage():
        return page.locator('#yard')

    def status():
        return page.locator('#walk-status').text_content()

    def pos():
        return tuple(float(stage().get_attribute('data-walk-'+axis)) for axis in ['x','z'])

    def mode():
        return stage().get_attribute('data-riding')

    def jumping():
        return stage().get_attribute('data-jumping')

    def rise():
        return float(stage().get_attribute('data-jump-height'))

    def yaw():
        return float(stage().get_attribute('data-riding-yaw'))

    def last():
        return stage().get_attribute('data-last-jump')

    def shot(name):
        jpeg=cdp.send('Page.captureScreenshot', {'format':'jpeg','quality':92,'fromSurface':True})['data']
        (config.output/(name+'.jpg')).write_bytes(b64decode(jpeg))

    def leap(number,image=None):
        page.keyboard.down('w')
        spin()
        print('aanrijden',number,pos(),yaw(),status(),flush=True)
        assert f'Hindernis {number}' in status()
        page.keyboard.press('Space')
        page.keyboard.up('w')
        spin(9)
        assert jumping()==f'spring-{number}' and rise()>0,(jumping(),rise(),status())
        act('Escape')
        assert mode()=='pony-bont',mode()
        if image and not config.no_images:
            shot(image)
        spin(17)
        assert jumping()=='' and rise()==0 and last()==str(number),(jumping(),rise(),last(),pos())
        print('geland',number,pos(),flush=True)

    page.goto(url+'/index.html',wait_until='domcontentloaded')
    page.get_by_role('link',name='Naar de Paardenweide').click()
    page.locator('#status').get_by_text('Dit is een oefenerf.',exact=False).wait_for(timeout=45000)
    assert stage().get_attribute('data-renderer')=='webgl2'
    spin(3)
    page.locator('#walk-enter').click()
    spin()
    assert 'Weidepoort dicht' in status(),status()
    act()
    spin(24)
    assert 'Weidepoort open' in status(),status()
    move('w',25)
    assert pos()[1]<4.6,pos()
    act()
    spin(24)
    assert 'Weidepoort dicht' in status(),status()
    move('w',14)
    move('d',10)
    assert 'Shetlander' in status(),status()
    act()
    assert mode()=='pony-bont'
    move('a',30)
    move('w',68)
    act('Space')
    assert not jumping()
    print('geweigerd buiten het afzetpunt',pos(),yaw(),flush=True)
    move('d',30)
    move('w',19)
    assert pos()[0]<3, pos()
    leap(1,'SleutelStad-Springen-eerste')
    if not config.single:
        move('d',60)
        leap(1)
        move('w',22)
        leap(2,'SleutelStad-Springen-ruiter')
        move('w',22)
        leap(3,'SleutelStad-Springen-derde')
        move('w',30)
        assert pos()[0]>-6.1,pos()
    act()
    assert not mode(),mode()
    print('Paardenweide via normale ingangen; hindernis(sen), hek, afstappen; paginafouten:',errors,flush=True)
    assert not errors,errors
    chrome.close()

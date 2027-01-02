"""Puts Firefox and WebKit for the browser tests into a folder of their own, as was done by hand on 2 January 2027.

Usage: python3 tools/install_test_browsers.py <target folder> --yes-the-owner-allowed-this

The owner allowed this install on 2 January 2027, for the cloud machine only. It costs nothing. On any other computer
ask the owner first, and wait for a clear yes. Without the long flag nothing is downloaded.

The browsers come from Microsoft's public container image for the version of @playwright/test in site/node_modules.
Of that image only the two parts that hold Firefox and WebKit are downloaded, about 230 MB together, and each is used
only if its SHA-256 is the one the image names. What the machine's own browser folder ($PLAYWRIGHT_BROWSERS_PATH)
holds is linked into the target, so that Chromium is found there too. The tests then find all three with
PLAYWRIGHT_BROWSERS_PATH=<target folder>, see site/README.md.

It installs no system package. At its end it says which shared libraries are still missing, and the command with which
a person may install them. Needs Python 3.12 or later and Linux on an Intel or AMD processor.

The target folder is emptied first. So it must be missing, empty, or made by an earlier run of a tool that leaves the
marker of made_folder.py. Any other target is refused, and so is the machine's own browser folder.
"""
import argparse, hashlib, http.client, json, os, re, shutil, subprocess, sys, tarfile, urllib.error, urllib.request
from pathlib import Path

sys.dont_write_bytecode = True   # no __pycache__ in the repository
from made_folder import MARKER, refuse, refuse_wrong_target

REPOSITORY = Path(__file__).resolve().parent.parent
LIBRARY = REPOSITORY / 'site/node_modules/@playwright/test/package.json'
REGISTRY = 'https://mcr.microsoft.com/v2/playwright'
BROWSERS = ('firefox', 'webkit')
ALLOWED = ('The owner allowed this install on 2 January 2027, for the cloud machine only. It costs nothing. '
           'On any other computer ask the owner first.')
# What was missing on the cloud machine on 2 January 2027. This tool does not install them.
PACKAGES = """gstreamer1.0-libav gstreamer1.0-plugins-bad gstreamer1.0-plugins-base gstreamer1.0-plugins-good libavif16
libenchant-2-2 libevent-2.1-7t64 libgles2 libgstreamer-gl1.0-0 libgstreamer-plugins-bad1.0-0 libgtk-4-1 libmanette-0.2-0
libsecret-1-0 libwayland-server0 libwoff1""".split()
LISTS = 'application/vnd.oci.image.index.v1+json, application/vnd.docker.distribution.manifest.list.v2+json'
IMAGES = 'application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json'


def stop(why):
    """Ends the tool with exit code 1, once the target may have been changed."""
    sys.exit(f'Stopped. {why}.')


def opened(path, accept='*/*'):
    return urllib.request.urlopen(urllib.request.Request(f'{REGISTRY}/{path}', headers={'Accept': accept}), timeout=60)


def check_digest(found, digest, what):
    if digest != f'sha256:{found}':
        stop(f'{what} is not what the image names: its SHA-256 is {found}, and {digest} was expected. It was not used')


def document(path, accept='*/*', digest=None):
    """A small JSON file of the registry, checked against its digest where it has one."""
    with opened(path, accept) as answer:
        data = answer.read()
    if digest:
        check_digest(hashlib.sha256(data).hexdigest(), digest, path)
    return json.loads(data)


def layers_of(manifest, config):
    """The layer of each browser: the one whose build step installs it. Steps marked empty_layer have none."""
    steps = [step.get('created_by', '') for step in config['history'] if not step.get('empty_layer')]
    if len(steps) != len(manifest['layers']):
        stop(f"The image has {len(manifest['layers'])} layers and {len(steps)} build steps that made one")
    found = {}
    for browser in BROWSERS:
        fitting = [layer for step, layer in zip(steps, manifest['layers']) if re.search(rf'\binstall\b[^&|;]*\b{browser}\b', step)]
        if len(fitting) != 1:
            stop(f'{len(fitting)} build steps of the image install {browser}, and one was expected')
        found[browser] = fitting[0]
    return found


def download(digest, size, file):
    """Saves a layer, and stops unless it is the one that the digest names."""
    print(f'Downloading {size / 1e6:.0f} MB: {digest}', flush=True)
    sum_ = hashlib.sha256()
    with opened(f'blobs/{digest}') as answer, open(file, 'wb') as out:
        while part := answer.read(1 << 20):
            sum_.update(part)
            out.write(part)
    check_digest(sum_.hexdigest(), digest, 'The download')


def unpack(file, browser, target, work):
    """Takes only the browser's own folder, ms-playwright/<browser>-<number>, out of a layer."""
    wanted = re.compile(rf'(?:\./)?ms-playwright/({browser}-\d+)(?:/|$)')
    names = set()
    with tarfile.open(file) as layer:
        for member in layer:
            if match := wanted.match(member.name):
                names.add(match[1])
                layer.extract(member, work, filter='data')
    if len(names) != 1:
        stop(f'The layer of {browser} holds {len(names)} folders ms-playwright/{browser}-<number>, and one was expected')
    (work / 'ms-playwright' / names.copy().pop()).rename(target / names.copy().pop())
    return target / names.pop()


def link_own(own, target):
    """Links the browsers that the machine has already, such as chromium-1243, unless the target has them."""
    for folder in sorted(own.iterdir()) if own else []:
        if re.fullmatch(r'\w+-\d+', folder.name) and folder.is_dir() and not (target / folder.name).exists():
            (target / folder.name).symlink_to(folder.resolve())
            print(f'Linked {folder.name}, which the machine has already.')


def missing_libraries(folder):
    """The shared libraries that the programs in a browser's folder ask for and that nobody has."""
    missing = set()
    # WebKit comes as two programs in two folders, each with libraries of its own.
    for part in (one for one in folder.iterdir() if one.is_dir()):
        files = [file for file in part.rglob('*') if file.is_file() and not file.is_symlink()]
        programs = []
        for file in files:
            with open(file, 'rb') as start:
                if start.read(4) == b'\x7fELF':
                    programs.append(file)
        own = os.pathsep.join(sorted({str(file.parent) for file in programs}))
        for file in programs:
            said = subprocess.run(['ldd', str(file)], capture_output=True, text=True, env={**os.environ, 'LD_LIBRARY_PATH': own}).stdout
            missing.update(re.findall(r'^\s*(\S+) => not found', said, re.M))
    return sorted(missing)


def main():
    parser = argparse.ArgumentParser(description=ALLOWED, allow_abbrev=False)
    parser.add_argument('target', type=Path, help='the folder for the browsers: missing, empty, or made by an earlier run')
    parser.add_argument('--yes-the-owner-allowed-this', action='store_true', dest='allowed', help='without it nothing is downloaded')
    args = parser.parse_args()
    print(ALLOWED, flush=True)
    if not args.allowed:
        refuse('To go on, add --yes-the-owner-allowed-this')

    target = Path(os.path.realpath(args.target))
    own = Path(os.path.realpath(os.environ['PLAYWRIGHT_BROWSERS_PATH'])) if os.environ.get('PLAYWRIGHT_BROWSERS_PATH') else None
    refuse_wrong_target(target, [own] if own else [], REPOSITORY, needs=[LIBRARY, *([own] if own else [])])

    version = json.loads(LIBRARY.read_text(encoding='utf-8'))['version']
    print(f'@playwright/test is {version}: taking the image playwright:v{version}-noble.', flush=True)
    entries = document(f'manifests/v{version}-noble', LISTS).get('manifests', [])
    fitting = [one for one in entries if (one['platform']['architecture'], one['platform']['os']) == ('amd64', 'linux')]
    if len(fitting) != 1:
        stop(f'The image has {len(fitting)} entries for amd64 and linux, and one was expected')
    manifest = document(f"manifests/{fitting[0]['digest']}", IMAGES, fitting[0]['digest'])
    config = document(f"blobs/{manifest['config']['digest']}", digest=manifest['config']['digest'])
    layers = layers_of(manifest, config)

    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)
    (target / MARKER).touch()
    work = target / '.unpacking'
    try:
        folders = []
        for browser, layer in layers.items():
            work.mkdir()
            download(layer['digest'], layer['size'], work / 'layer')
            folders.append(unpack(work / 'layer', browser, target, work))
            shutil.rmtree(work)
            print(f'Unpacked {folders[-1].name}.', flush=True)
    finally:
        shutil.rmtree(work, ignore_errors=True)
    if own:
        link_own(own, target)
    else:
        print('PLAYWRIGHT_BROWSERS_PATH is not set, so Chromium was not linked into the folder.')

    for folder in folders:
        print(f'Shared libraries that {folder.name} still misses: {", ".join(missing_libraries(folder)) or "none"}.')
    print('If one is missing, or a browser does not start, a person may run this, with the same yes of the owner:')
    print(f'apt-get install -y --no-install-recommends {" ".join(PACKAGES)}')
    print(f'Done. The tests find the browsers with PLAYWRIGHT_BROWSERS_PATH={target}')


if __name__ == '__main__':
    try:
        main()
    except (urllib.error.URLError, http.client.HTTPException, TimeoutError, ConnectionError, tarfile.TarError) as error:
        stop(f'The download did not work: {error}')

"""Generate AirStream partner URLs locally. Run python _tools/partner_links.py https://www.klook.com/ --tag cityguide
Use public destination URLs only. The token is read privately and never written to disk.
"""
import argparse
import getpass
import json
import os
import re
import urllib.request
from urllib.parse import urlsplit

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('urls', nargs='+')
    parser.add_argument('--tag', default='planner')
    args = parser.parse_args()
    if len(args.urls) > 10 or not re.fullmatch('[A-Za-z0-9]{1,30}', args.tag):
        parser.error('Use up to ten links and a short, non-personal alphanumeric tag.')
    for url in args.urls:
        parts = urlsplit(url)
        if parts.scheme != 'https' or not parts.hostname or parts.username or parts.hostname.endswith(('tp.st','tp.media')):
            parser.error('Provide full public HTTPS brand URLs.')
    token = os.getenv('TRAVELPAYOUTS_TOKEN') or getpass.getpass('Travelpayouts API token (hidden) ')
    if not token.strip():
        parser.error('Missing API token.')
    body = dict(trs=294226, marker=516419, shorten=True,
                links=[dict(url=url, sub_id=args.tag) for url in args.urls])
    request = urllib.request.Request('https://api.travelpayouts.com/links/v1/create',
        data=json.dumps(body).encode(), headers={'X-Access-Token': token.strip(), 'Content-Type':'application/json'})
    try:
        with urllib.request.build_opener(NoRedirect()).open(request, timeout=20) as response:
            data = json.load(response)
        result = data['result']
        if (str(result['trs']), str(result['marker'])) != ('294226','516419') or len(result['links']) != len(args.urls):
            raise ValueError()
        urls = []
        for link in result['links']:
            if link['code'] != 'success' or not link['partner_url'].startswith('https://'):
                raise ValueError()
            urls.append(link['partner_url'])
    except (OSError, KeyError, TypeError, ValueError):
        raise SystemExit('Conversion failed. Check the token, limits and programme eligibility.') from None
    print(*urls, sep='\n')

if __name__ == '__main__':
    main()

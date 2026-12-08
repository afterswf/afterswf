import { execFileSync } from 'child_process';
import { realpathSync } from 'fs';

function git (args, cwd) {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true }).trim();
}

// The commits in each bundled package of this monorepo since the previous release (the latest
// @afterswf/afterswf@* tag, or @afterswf/embed@* or embed/v* from when embed was released separately), for
// HISTORY.txt. Packages from npm have
// no commits here, so they're left out.
export async function releaseLog (reposList = []) {
    let since = '';
    try {
        since = git(['describe', '--tags', '--abbrev=0', '--match', '@afterswf/afterswf@*', '--match', '@afterswf/embed@*', '--match', 'embed/v*', 'HEAD'], '.');
    } catch {
        // no release yet
    }

    const root = git(['rev-parse', '--show-toplevel'], '.');
    // the date too, as histories imported into the monorepo aren't reachable from older embed tags
    const range = since ? [`--since=${git(['log', '-1', '--format=%cI', since], '.')}`, `${since}..HEAD`] : ['HEAD'];

    return reposList.map(({ name, url }) => {
        const dir = realpathSync(url);
        const inRepo = dir.startsWith(root + '/') && !dir.includes('/node_modules/');
        const commits = inRepo
            ? git(['log', '--pretty=format:%cd; %s', '--date=short', ...range, '--', dir], root)
                .split('\n').filter(Boolean)
            : [];

        return { name, url, endTag: since || '(start)', currentTag: 'HEAD', commits };
    });
}

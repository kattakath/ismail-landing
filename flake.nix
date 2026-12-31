# ismail.kattakath.com, on the fleet's shared repo shape (github:ismailkattakath/repo-kit).
# The site has no build step: this flake holds its checks and the kit's generated files.
#
#   nix develop           → the kit's devShell
#   nix fmt               → treefmt (Nix, CSS, JS)
#   nix flake check       → every check CI runs: the site's own below, treefmt, generated files
#   nix run .#sync-shared → copy index.html's shared head, header and footer into the other pages
#   nix run .#sync-theme  → replace resume/theme with the current build of the resume theme
#   nix run .#write-files → regenerate LICENSE (CC-BY-4.0), .envrc, .editorconfig, devcontainer.json
{
  description = "ismail-landing — the static landing page at ismail.kattakath.com";

  inputs = {
    repo-kit.url = "github:ismailkattakath/repo-kit";
    nixpkgs.follows = "repo-kit/nixpkgs";
    flake-parts.follows = "repo-kit/flake-parts";
  };

  outputs =
    inputs@{ flake-parts, repo-kit, ... }:
    flake-parts.lib.mkFlake { inherit inputs; } {
      imports = [ repo-kit.flakeModules.default ];

      repoKit = {
        name = "ismail-landing";
        license = {
          spdx = "CC-BY-4.0";
          year = "2026";
          holder = "Ismail Kattakath";
        };
      };

      perSystem =
        { pkgs, ... }:
        let
          check =
            name: tools: script:
            pkgs.runCommand name { nativeBuildInputs = tools; } "cd ${./.} && ${script} && touch $out";
        in
        {
          # resume/theme is a copy, so nothing here reformats it.
          treefmt.settings.global.excludes = [ "resume/theme/*" ];
          treefmt.programs.biome = {
            enable = true;
            settings.formatter = {
              indentStyle = "space";
              lineWidth = 100;
            };
          };

          packages.sync-shared = pkgs.writeShellApplication {
            name = "sync-shared";
            runtimeInputs = [ pkgs.python3 ];
            text = "python3 scripts/shared.py";
          };

          # The theme's source and tests live in agentic-jobseek (theme/web); this copies its package.
          packages.sync-theme = pkgs.writeShellApplication {
            name = "sync-theme";
            runtimeInputs = [ pkgs.git ];
            text = ''
              tmp=$(mktemp -d)
              trap 'rm -rf "$tmp"' EXIT
              git clone --quiet --depth 1 https://github.com/ismailkattakath/agentic-jobseek "$tmp/src"
              nix develop "$tmp/src" -c npm pack "$tmp/src/theme/web" --pack-destination "$tmp"
              rm -rf resume/theme
              mkdir -p resume/theme
              tar -xzf "$tmp"/jsonresume-theme-kattakath-*.tgz -C resume/theme --strip-components=1 --exclude='*/README.md'
            '';
          };

          checks = {
            # Valid HTML and SVG, warnings included.
            html = check "html" [
              pkgs.validator-nu
            ] "vnu --Werror --skip-non-html . && vnu --Werror --svg $(find . -name '*.svg')";
            # Every local link, asset, #fragment and share picture resolves; offline, so no other site can fail it.
            links =
              check "links" [ pkgs.lychee ]
                ''SSL_CERT_FILE=${pkgs.cacert}/etc/ssl/certs/ca-bundle.crt lychee --offline --no-progress --root-dir "$PWD" --index-files index.html --include-fragments . && for p in $(grep -rhoP 'og:image" content="https://ismail.kattakath.com\K[^"]+' --include='*.html' .); do test -f ".$p" || exit 1; done'';
            # HTML, CSS and JS lint, accessibility rules and warnings included.
            lint = check "lint" [
              pkgs.biome
            ] "biome lint --error-on-warnings $(find . -name '*.html') *.css *.js resume/*.js";
            # One head, header and footer on every page.
            shared = check "shared" [ pkgs.python3 ] "python3 scripts/shared.py --check";
          };
        };
    };
}

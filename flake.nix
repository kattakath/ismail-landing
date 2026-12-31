# ismail.kattakath.com, on the fleet's shared repo shape (github:ismailkattakath/repo-kit).
# The site has no build step: this flake holds its checks and the kit's generated files.
#
#   nix develop           → the kit's devShell
#   nix fmt               → treefmt (Nix, CSS, JS)
#   nix flake check       → every check CI runs: the site's own below, treefmt, generated files
#   nix run .#sync-shared → copy index.html's shared head, header and footer into the other pages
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
            ] "biome lint --error-on-warnings $(find . -name '*.html') *.css *.js";
            # One head, header and footer on every page.
            shared = check "shared" [ pkgs.python3 ] "python3 scripts/shared.py --check";
          };
        };
    };
}

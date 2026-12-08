# Changelog

## 5.1.5

Changes since 5.1.4.

### Fixed

- The Docker image and the desktop app build again. The build of `@hoprnet/hopr-sdk` they used, `5.0.0-rc.0-commit.1a334cf`, is gone from the HOPR registry, so `pnpm install` stopped on the lockfile. They now use `5.0.0-rc.0-commit.6ba6093`, the registry's `next`.

## 5.1.4

Changes since 5.1.3.

### Added

- Earnings charts show exit earnings, in aqua green on top of Other: in the bars, the figures above each chart, the tooltip and the legend. They are the PIX rewards, the wxHOPR the pool blokli names `curvy_vault` (CurvyVaultV2, a shielded vault) pays out, at what the recipient received after the pool's fee. The pool pays safes, and nothing on chain tells which node earned it. So the chart of a safe, on SAFE INFO and per safe on the watchlist, and the watchlist's chart of all watched nodes have them for the safes with a node registered as a Gnosis VPN exit (`gvpn:exit`). A node's chart has them only when the node is its safe's only exit. Every other chart shows no exit earnings. The indexer reads the pool's payouts in the same windows as the channels, and the exits and their safes from blokli every hour. Its API takes `safes=` next to `nodes=` and returns `pix` per bucket, per node and in total, and `exitEarnings`, whether the chart shows them. The index is rebuilt (`INDEX_VERSION` 2), from the new snapshot.
- Every net counts the exit earnings, all of them the indexer has, by the same rules as the charts: the Net of each node and safe row in the tables of the watchlist and SAFE → NODES, the Net of the watchlist, the Net on SAFE INFO and the safe's Net in the header. The tables have an Exit earnings column, hidden at first. The indexer's API answers them at `exit-earnings?nodes=…&safes=…`. Without an indexer, as on the web deploys, the nets are earned - spent as before.
- The nodes registered as Gnosis VPN exits (`gvpn:exit`) carry an E in a serif font, in the Gnosis VPN pink of the charts, over their icon, wherever a node is listed: the tables, channels, peers and aliases. The exits are read from blokli, also without an indexer, once for all icons and again every 10 minutes.
- `pnpm dev` starts the earnings indexer next to the dev server. `pnpm dev:web` starts the dev server alone.

### Fixed

- The first bar of a range holds its whole day, hour or week, as in a longer range. It held only the part after the same time a range ago, so on 7d with 1d bars the first day showed less, or nothing, than on 30d.

### Changed

- The snapshot of the piz-palu index that ships with the desktop app and the Docker image goes up to 8 December 2026, 09:57 CET (block 49680249), with 584 payouts of exit earnings.

## 5.1.3

Changes since 5.1.2.

### Added

- Earnings charts tell Gnosis VPN apart, in pink between CT and the rest, which is now called Other instead of Traffic: in the bars, the figures above each chart, the tooltip and the legend. Gnosis VPN is the tickets paid by its exits, the nodes registered as `gvpn:exit` in the HoprServiceRegistry, and by its clients, the nodes that bound their key and never announced an address. The exits are certain. The clients are very likely: another app that does not announce its node would look the same. Other is mostly relays paying relays on paths of 2 hops and more, which hide who sent the packet, so some of it is Gnosis VPN and CT too. The indexer reads both lists from blokli, again every hour, and its API returns the exits and clients as figures of their own (`vpnExits`, `vpnClients`, `other` instead of `traffic`). The whole history is split at once, also for a node that turns out to be a Gnosis VPN node later.

### Changed

- The snapshot of the piz-palu index that ships with the desktop app and the Docker image goes up to 2 December 2026, 16:15 CET (block 49582766).

## 5.1.2

Changes since 5.1.1.

### Added

- Earnings charts open on their own in a popup: click any chart, full width with switches of its own for range and bucket, which the browser remembers. On WATCHLIST a click on the name of a safe or a node in the table opens its chart there too.
- Aliases for safes. WATCHLIST has the alias button in each safe's row, next to its nodes button. A safe's alias shows in its row, over its chart in Earnings per safe, in the Safe nodes dialog, on the Addresses cards of SAFE INFO and NODE INFO, and in the Safe Apps. ALIASES has a Type column, Node or Safe; a safe has no ping, channel, session or watch box.
- The desktop app and the Docker image ship a snapshot of the piz-palu index up to 18 November 2026, 23:00 CET (block 49349715), so a new database only reads the blocks since from the chain. An index of the same channels contract that is further behind is brought up to it too, its settings and watched nodes stay.

### Changed

- Each bar of the earnings charts is as tall as its net: CT, traffic and spent share it in proportion to their figures. A bucket where the nodes spent more than they earned hangs below the axis in red as the loss, and Net in its tooltip and in the figures above the chart gets a red swatch. Tickets that cancel out but leave a few wei, e.g. 2 of 5 wxHOPR against 4 of 2.5, count as 0 and no loss.
- Aliases may contain spaces, only those around them are dropped, and an imported CSV keeps them instead of turning them into underscores. The alias dialog asks for the alias first, then the node or safe address.
- The copy button next to an address says Copy address.

## 5.1.1

Changes since 5.1.0.

### Changed

- No warning on WATCHLIST and NODE ADMIN → CONFIGURATION about a Docker container without a volume at `/data`. The indexer still warns about it in the container log when it starts.

## 5.1.0

Changes since 5.0.4.

### Added

- WATCHLIST: earnings over time under the list of nodes, as stacked bars of CT earnings, traffic earnings above them and what the nodes spent, greyed out blue, on top. The figures above each chart are CT, Traffic, Spent (negative) and Net in wxHOPR; hovering a bar shows them for that bar, Net under a line. Three sections, each hidden and shown with the arrow next to its title like the closed channels tables, with one set of switches on the right of the title for all its charts: ranges of 24h, 7d, 30d, 90d or all, in buckets of 15 minutes, an hour, a day or a week on your own clock. First Earnings of all watched nodes. Then Earnings per safe, a smaller chart for each safe in the watchlist covering all its nodes, and Earnings per node, one for each watched node under its alias and address, A to Z like the table opens (aliases first) whatever the table is sorted by, as many side by side as the screen fits. All are open until hidden; the browser remembers that and the range and bucket picked in each section, so a section opens as it was left. Above the chart of all watched nodes, Indexer status: 63% tells how far the indexer got, refreshed every 5 seconds. While it syncs the charts fill in block by block, and the part of the range not indexed yet is shaded with Syncing in the middle.
- An earnings indexer in the desktop app and the Docker image behind the chart. It reads every HoprChannels log of the network through the Gnosis RPCs set in the app and keeps every ticket redemption in a SQLite database, so a node added to the watchlist has its whole history at once. The first sync of piz-palu takes about a minute. Its totals match blokli's Earned exactly, its spent the Spent of the node tables. The database carries its versions: an update that changes how it indexes rebuilds the index from the chain in a minute or two and keeps the settings, and a database from a newer version, after a downgrade, is replaced by a new one.
- SAFE INFO: Earnings of the safe under the cards, the chart of the watchlist for every node of the safe. The Addresses card is no taller than the Network dashboard card next to it, a safe of many nodes scrolls inside it.
- NODE INFO: Earnings of the node under the cards, the chart of the watchlist for the connected node, full width.
- SAFE → NODES: Earnings per node under the table, the charts of the watchlist for every node of the safe.
- NODE ADMIN → CONFIGURATION: CT nodes. Tickets from the channels of these nodes count as CT earnings, all others as traffic; changing the list re-splits the whole history at once. By default these are the 5 nodes of the piz-palu CT safe `0x75E78c4ef91d567F63c5cBD5c5919e7c40436C00`, the only ones paying tickets to some 300 nodes each. And Indexer status: 63%, from the network's first block to its newest, 100% once caught up.
- Docker: the image runs the indexer next to nginx and keeps its database in `/data`. Run it with `-v hopr-admin-data:/data`; without a volume the UI warns that the settings and the history are lost when the container is recreated. `INDEXER_RPC_URLS`, `INDEXER_BLOKLI_URL` and `INDEXER_CT_NODES` set the first settings of a new database, `INDEXER_ENABLED=false` leaves the indexer out.

### Changed

- The Gnosis RPCs and the Blokli URL are saved in the indexer's database instead of the browser, so in Docker every browser shares them. Your current ones move there the first time you open the app. The browser keeps a copy and puts it back into a database that has never been saved to, e.g. after a container was recreated without a volume.
- Without an indexer (the web deploys) the app uses the default RPCs and blokli, and their settings can only be changed in the desktop app or the Docker image.
- The update commands for Docker in the header add the `/data` volume.
- Two more default Gnosis RPCs, last in the list: `https://gnosis.drpc.org` and `https://rpc.swiftnodes.io/rpc/gnosis`. Their free plans read at most 100 blocks of channel events per request, so they take over block numbers, balances and the newest blocks when the others fail, and the earnings indexer keeps syncing through them in small steps.
- The "Safe received … wxHopr / xDai" notifications are off by default. Every redeemed ticket raises the safe's balance, so they came all the time. Turn them back on with Safe received funds in NODE ADMIN → CONFIGURATION → Notifications.

### Fixed

- WATCHLIST and SAFE → NODES: the columns keep their width while scrolling. Only the rows on screen were laid out, so a column grew or shrank with the widest cell in view.

## 5.0.4

Changes since 5.0.3.

### Changed

- The blokli figures and the watchlist stop refreshing while the app is out of sight: its browser tab is in the background, or the desktop app is minimised or hidden (on macOS also while another window covers it). Back on screen they refresh at once if a minute has passed since the last refresh, otherwise when it has.
- The blokli figures and the watchlist refresh a minute after the previous refresh finished, instead of every minute on the clock, so a slow blokli or RPC never gets a new refresh while one is still running.
- ALIASES and WATCHLIST: the export button shows a floppy disk and the import button a file with an up arrow.

## 5.0.3

Changes since 5.0.2.

### Added

- A Safe App that adds a node to your Safe, opened in Safe{Wallet} by the new add node button on SAFE → NODES. Enter the node's address and sign: it includes the node in the Safe's node management module, the same transaction as `hopli safe-module add-node`. Started with the Safe and module and with some xDai, the node then registers itself with the Safe. The page finds the module itself and says when the node is in it already. The docker image serves its manifest under `/safe-app-add-node/`.
- A Safe App that removes a node from your Safe. Choose the node from a dropdown of the Safe's nodes and sign: it deregisters the node from the Safe on the node-safe registry and removes it from the Safe's node management module, as hopli does when it moves a node away. Each step is only sent when it applies, e.g. a node that has not registered yet is only removed from the module. The docker image serves its manifest under `/safe-app-remove-node/`.
- WATCHLIST: Net and Total of every safe in the list, styled like the figures in the header, in the middle of the line with the search. Each safe counts whole, as its row in the table does, and a figure stays `-` until it is known for every safe. Hovering shows the full values; on narrow screens the figures go under the search.
- SAFE INFO: an Actions box with Set allowance, Add node and Remove node. Each line, the action's name with the Safe{Wallet} logo, is one button that opens its Safe App in Safe{Wallet}.

### Changed

- SAFE INFO: an unlimited allowance shows as ∞ in the Safe box, so "allowance ∞ · raise" no longer gets cut off on narrower screens.

### Fixed

- Desktop app: "raise" next to the allowance on SAFE INFO, and the low allowance notification, open the allowance page as a Safe App in Safe{Wallet}, as they do in the web version, instead of only the Safe's home page. Safe{Wallet} loads Safe Apps over http(s) only, so while the app runs it serves the page at `http://127.0.0.1:4678/safe-app`, or on a random port when 4678 is taken.
- Sorting a table by its Node column puts the nodes with an alias first, ordered by alias, and then the rest ordered by address. Sorted Z→A, the nodes with an alias still come first. Aliases were ignored on SAFE → NODES, the watchlist and PEERS, and mixed in with the addresses in the channel tables. SAFE → NODES and the watchlist open in this order.
- NODE INFO: Blokli provider shows the blokli the node syncs from again, instead of the Blokli URL set in NODE ADMIN → CONFIGURATION.

## 5.0.2

Changes since 5.0.1.

### Added

- A column selector in the node tables on SAFE → NODES and on the watchlist, next to the search. Each table remembers its columns in the browser. Earned and Spent are hidden by default.
- A checkbox in the header of the watch column on SAFE → NODES adds all nodes of the safe to the watchlist, or removes them when all are watched already.

### Changed

- The Windows desktop app has no menu bar. With it go the menu's Check for Updates…, Releases, Report an Issue and About items and its keyboard shortcuts for reload, developer tools, zoom and full screen. The app still checks for updates on start and every 6 hours, and copy and paste work as before.
- The Net figure is green, or red when it is below zero, in the Net column of the node tables and in the Safe figures in the header, as it already was on the Node and Safe info pages.
- The header shows all the node and safe figures that fit in it, instead of dropping Safe channels and Net below a 1280px wide window and Safe below 760px. When the room runs out it drops Safe channels first, then Net, then Safe; all of them stay in the popover a click on the figures opens.
- The header no longer shows the "?" button with the help for the page.

### Fixed

- The macOS desktop app could not reach nodes on the local network, even with its Local Network permission turned on. macOS tells apps apart for that permission by an ID inside their executables, which the app shared with every other app built on the same Electron version, so macOS could apply another app's setting to it. The app's executables now have IDs of their own. macOS asks for the Local Network permission once more after the update.

## 5.0.1

Changes since 5.0.0.

### Changed

- The macOS desktop app is one universal app for Apple Silicon and Intel, `hopr-node-admin-<version>-mac-universal.dmg`, instead of one download per architecture. Installed apps of either architecture update to it.
- CONNECT NODE: when the node cannot be reached or fails to log in, the error is shown without the "Login anyways" button, which opened the app without any node data.

### Fixed

- macOS lists the desktop app as HOPR Node Admin in System Settings → Privacy & Security, such as under Local Network, instead of as Electron. The app is now signed ad-hoc with its own ID, `org.mjadach-iv.hopr-node-admin`, and the Local Network permission prompt says why the app asks. macOS asks for the Local Network permission once more after the update.
- CONNECT NODE: the login error and the "Connecting to Node" loader use the dark admin theme. The error showed light text on a white background and the loader covered the page in white.
- Where the browser does not allow clipboard access, such as over plain http, the copy buttons next to addresses and code are hidden instead of disabled, and double-clicking a table cell no longer shows "Copied" without copying.

## 5.0.0

Changes since 5.0.0-alpha.16.

### Added

- A desktop app for macOS (Apple Silicon and Intel), Windows and Linux (x64 and arm64), attached to every GitHub release. It is the same app as the web version and talks to the node directly, so no Docker container or web server is needed.
- The desktop app updates itself from the GitHub releases: it checks on start and every 6 hours, downloads the new version in the background and shows "Restart to update" in the header once it is ready. "Check for Updates…" is in the app menu on macOS and in Help on Windows and Linux. Until the macOS app is signed, it cannot install updates itself, so on macOS the header shows "Update available" and links to the release.
- Links to other sites, such as the explorer, Safe{Wallet} and the node's API docs, open in the system browser from the desktop app.

### Changed

- In the desktop app, "raise" next to a low allowance and the "Allowance too low" notification open the Safe in Safe{Wallet}, since Safe{Wallet} cannot load the allowance Safe App from the desktop app.
- The "Update available" notice of the Docker version only offers versions published as a GitHub release, not every git tag.

### Fixed

- The copy buttons next to addresses are enabled wherever the browser allows clipboard access, instead of only on https, localhost and 127.0.0.1.

## 5.0.0-alpha.16

Changes since 5.0.0-alpha.15.

### Added

- WATCHLIST: export and import buttons next to +. Export saves the watched nodes as `watchlist.csv` (one `node` column). Import reads a CSV or text file and takes the first address of each line, so a header row or extra columns are fine. It adds the nodes to the watchlist and keeps the ones already watched, and a toast says how many were added.
- ALIASES: the same watchlist checkbox as on SAFE → NODES at the end of every row, to add the node to the watchlist or remove it.

### Changed

- The watchlist checkbox on SAFE → NODES shows an eye instead of the tick when the node is watched.
- NODE ADMIN → CONFIGURATION is now called SETTINGS, at `/admin/settings`. The old `/admin/configuration` links redirect there.

## 5.0.0-alpha.15

Changes since 5.0.0-alpha.14.

### Changed

- Channel tables: a channel the node API reports as Open while blokli does not shows a red "Error" status instead of "Open · closable …", with a tooltip naming both statuses and the closure time.
- The collapsed sidebar is narrower and shows only the icons, centered, with no text cut off at its edge. The icons stay in place while the sidebar opens and closes, and the group headers and labels no longer wrap onto two lines during the animation. Its section icons are dark yellow.

## 5.0.0-alpha.14

Changes since 5.0.0-alpha.13.

### Added

- NODE ADMIN → WATCHLIST: the nodes you pick, in the same table as SAFE → NODES, grouped under a header row per safe. The header row shows the full safe address with its Safe{Wallet}, copy and explorer links, the safe's wxHOPR as "in safe / total" in the Balance column, with a tooltip laid out like the safe menu in the header (Balance, Total balance, full precision), and the sums of In channels, Net, Earned and Spent over every node of the safe, watched or not. The figures come from blokli, the Gnosis RPCs and the network dashboard, so the page works without connecting to a node and refreshes every minute. Nodes blokli knows no safe for are grouped as "Not registered to a safe".
- WATCHLIST rows have two actions: Create alias, and a trash icon that removes the node from the watchlist.
- SAFE → NODES: a checkbox at the end of every row adds the node to the watchlist or removes it. The list is kept in the browser, and the WATCHLIST menu entry shows how many nodes it holds.
- WATCHLIST: at the far right of every safe header row, a "watched/all nodes" button behind a nodes icon opens a dialog listing every node registered to the safe, from blokli, with a checkbox per node to add it to or remove it from the watchlist in one go.
- WATCHLIST: a + button next to refresh adds a node or a safe by its address. A node is watched right away, a safe opens the dialog of its nodes with all of them ticked.
- SAFE INFO: an allowance below 10k wxHOPR is shown in red with a warning icon, and a "raise" link next to it opens the new allowance Safe App in Safe{Wallet}.
- Notifications: "Allowance too low" when the Safe's allowance is below 10k wxHOPR, once right after login or when it drops below; clicking it opens the allowance Safe App in Safe{Wallet}. Notifications can now link outside the app, opened in a new tab.
- `/safe-app`: a page meant to run as a custom Safe App inside Safe{Wallet} to set the allowance. It shows the Safe's current allowance from blokli, takes the new allowance (100k by default, Max for unlimited, 0 revokes it) and hands the wxHOPR `approve` for the channels contract to Safe{Wallet}'s sign dialog. Safe{Wallet} reads `/safe-app/manifest.json` cross-origin, so the host must serve it with CORS headers; `nginx.conf` and `vercel.json` do, the FTP deploy target needs the same.

### Changed

- SAFE → NODES: the xDai column is called Balance.
- WATCHLIST: without a connected node, Last seen is when the network dashboard last reached the node.
- Disabled row actions in every table are dimmed, so they no longer look like the available ones until the row is hovered.
- Changing the Blokli URL on NODE ADMIN → CONFIGURATION reloads all data of the connected node, as after a fresh login.

### Fixed

- After logging in from the connect dialog, the blokli figures load again: the nodes on SAFE → NODES, In safe channels, Safe net and Total staked in the safe menu, SAFE INFO, the Tickets card and the blokli cells of the channel tables. They showed '-' until the page was reloaded.
- The app no longer fails to start where the browser blocks local storage, e.g. inside the Safe{Wallet} iframe with third-party storage blocked; settings then simply are not saved.

## 5.0.0-alpha.13

Changes since 5.0.0-alpha.12.

### Added

- SAFE INFO: a Module row with the address of the safe's node management module, read from the node's configuration, with the same explorer links as the safe address.

### Fixed

- NODE ADMIN → CONFIGURATION: the Add button for a new Gnosis RPC stays disabled, and Enter does nothing, until the URL has a real host: a domain with a dot, an IP address or localhost. A single word such as "abc" was accepted as http://abc.

## 5.0.0-alpha.12

Changes since 5.0.0-alpha.11.

### Added

- A NODE ADMIN group at the top of the menu, usable without connecting to a node: WATCHLIST (coming soon), ALIASES and CONFIGURATION (notifications, the Blokli URL and the Gnosis RPC list).

### Changed

- Aliases are one list shared by every node. The aliases saved per node are merged into it the first time the app starts: saved nodes are taken A-Z by name, then the nodes that were never saved, and the first alias for a peer address wins.
- CONFIGURATION under NODE keeps the Strategy and Configuration. Notifications, the Blokli URL and the Gnosis RPC list move to NODE ADMIN → CONFIGURATION.
- ALIASES moves from NETWORKING to NODE ADMIN. An old /networking/aliases link falls through to the home page.
- NETWORKING merges into NODE: PEERS, CHANNELS: IN, CHANNELS: OUT and SESSIONS now sit under NODE, at /node/... instead of /networking/.... An old /networking link falls through to the home page.
- CONFIGURATION is the last entry in NODE and in NODE ADMIN.
- The Blokli URL is one setting for every node, https://blokli.piz-palu.gnosisvpn.io by default, instead of the URL each node reports, and can be changed without connecting to a node. "Load url from node", enabled while connected, saves the URL the connected node reports. URLs saved per node are dropped.
- Smaller font in the Strategy and Configuration boxes on NODE → CONFIGURATION.
- Disconnecting on a NODE ADMIN page keeps you on that page instead of going to the home page.

### Fixed

- PEERS, CHANNELS: IN and CHANNELS: OUT show a loader until the first list arrives instead of "No entries", and the Epoch, Tickets and Spent/Earned cells show one while blokli reads the channels, which takes a while with many channels.
- Opening PEERS, CHANNELS: IN and CHANNELS: OUT with a few hundred rows is about 2-3x faster: tooltips mount on first hover, action dialogs on first open, fewer off-screen rows are rendered and node icons are cached. A loader shows while the rows render.
- Moving the mouse quickly across a table no longer leaves tooltips open behind it. Only the tooltip of the cell under the pointer shows.
- The RPC error link opens NODE ADMIN → CONFIGURATION, where the RPC list now is.
- The Add button next to a new Gnosis RPC is as wide as the Save button instead of half the line.
- Outlined buttons keep their text readable on hover instead of turning yellow on yellow.

### Removed

- The "merge aliases between nodes" switches, since there is one list now.

## 5.0.0-alpha.11

Changes since 5.0.0-alpha.10.

### Added

- NODE INFO: a Tickets card with the unredeemed, neglected and rejected ticket values and the number of on-chain redemptions. The Redeem all tickets button is in the page header, and the ticket questions are in the page's FAQ.

### Changed

- The Safe{Wallet} button next to the safe address opens the safe's home page in Safe{Wallet} instead of its apps page.

### Removed

- The TICKETS page. Its ticket price, minimum winning probability and earned value were already on NODE INFO, and the rest is in the new Tickets card.

## 5.0.0-alpha.10

Changes since 5.0.0-alpha.9.

### Fixed

- A safe with a node that never announced itself on chain showed Net as "-". Such a node cannot have opened a channel, so its channels and spent now count as 0. Values blokli could not answer for still show "-".

## 5.0.0-alpha.9

Changes since 5.0.0-alpha.8.

### Fixed

- The TypeScript check failed on BigInt literals in viem's ox dependency, breaking `pnpm build` and filling the dev server with errors.

## 5.0.0-alpha.8

Changes since 5.0.0-alpha.7.

### Added

- CONFIGURATION: a Gnosis RPC list under the Blokli URL. The RPCs are tried from the top, the next one taking over when one fails. Reorder them by drag and drop, remove them with the trash icon, add your own, then Save. Reset to default restores rpc.gnosischain.com, rpc.gnosis.gateway.fm and gnosis-rpc.publicnode.com.
- When every RPC fails, Spent and Net show "RPC error" instead of "-", in the header, on node and safe info, in the safe nodes table and on closed channels. A click opens the configuration page.

### Changed

- Spent falls back to the next RPC on any error. When none can read the whole chain in one request, the channel events are read in 10k block windows, which RPCs with a block range cap accept.
- CONFIGURATION: the Blokli URL's "Reset to node's" button is renamed Reset to default.

## 5.0.0-alpha.7

Changes since 5.0.0-alpha.6.

### Changed

- The header's safe chip and its breakdown show Net (earned - spent) in place of Earned and Spent.
- NODE INFO: Total staked and the Safe tile are gone. After Node gas come Node channels, Net, Earned and Spent, all for this node.
- SAFE INFO: Net moves to the fourth tile, before Earned and Spent.
- SAFE → NODES: a Net column before Earned and Spent.
- CHANNELS: closing channels count down to when they can be closed ("closable in 1:15"), with the exact time on hover.
- NODE INFO: the Blokli row in the addresses card is renamed Blokli provider and shows the URL scheme, e.g. `https://`.

### Removed

- NODE INFO: the Provider row in the Node & network card.

### Fixed

- Shortened negative amounts were rounded away from zero, so -0.0001 showed as -0.01.

## 5.0.0-alpha.6

Changes since 5.0.0-alpha.5.

### Added

- SAFE INFO page, above Nodes in the safe menu, laid out like node info: total staked, safe balance and channels, earned, spent and net over all safe nodes, the node count with a low xDAI warning, combined gas, the network dashboard's availability and throughput across the nodes, and the safe and node addresses. INFO in the node menu becomes NODE INFO.
- NODE INFO tells you when a newer stable hoprd is released: a warning triangle next to the outdated version, shown in orange, with the new version in its tooltip, and a notification once per node and release if node info notifications are on. Checked at most every 6 hours.
- The safe address on node and safe info opens the safe in Safe{Wallet}.
- NODE INFO: a Blokli row under Safe in the addresses card, showing the host and opening blokli's GraphiQL IDE.
- Total staked on node and safe info shows how much of it is in transit, held by closing channels until their closure is finalized.

### Changed

- The header's wallet chip is split in two: the node chip with connectivity and xDAI, the safe chip with the safe balance, channels, earned, spent and total. Each opens its own breakdown, and the mobile menu shows both.
- Earned and Spent in the header sum every node registered to the safe. They show "-" until every node's figure is known.
- Total staked and safe channels include closing channels, whose funds stay locked until the closure is finalized. The safe, channel and total figures come from one blokli response, so funds moving between the safe and a channel are not lost from the total. SAFE INFO lists closing channels next to the channel count.
- NODE INFO: the channels tile shows this node's open outgoing channels instead of the whole safe's, and Node gas comes right after Status.
- The update dialog's `docker run` command uses the admin UI's actual host port, or 4677 when served on 80/443.

### Removed

- NAT status on NODE INFO: libp2p autonat reports Private for nodes that peers do reach.

### Fixed

- Address tooltips no longer cover the copy and explorer buttons next to the address.

## 5.0.0-alpha.5

Changes since 5.0.0-alpha.4.

### Added

- Tables sort by clicking a column header. Numbers sort numerically and empty values go last.
- Spent next to Earned in the header: what counterparties redeemed from the node's outgoing channels, closed channels and earlier epochs included, read from the HoprChannels events.
- SAFE → NODES: a Spent column for each safe node, closed channels included.
- CHANNELS: the closed channels title is always shown, with its show/hide toggle next to it, and the choice is remembered. Closed channel rows get the ping, alias, channel and session actions.

### Changed

- Channel tables show the exact amount spent and earned per channel over all its epochs, closed channels included, instead of the ticket index × ticket price estimate, which undercounted multi-hop tickets. The estimate remains as a fallback, marked ≈, when the chain cannot be read.
- Channel events are requested in chunks of 200 channels, so safes with many nodes and channels can be read from public RPCs.
- The Scalar icon on NODE INFO is drawn in the primary yellow like the other icons, and the node dropdown button sits 8px further from the edge.

### Fixed

- SAFE → NODES loads the network dashboard figures for every safe node when the page opens, not only for the connected node.
- ALIASES: the last update date stays on one line.

## 5.0.0-alpha.4

Changes since 5.0.0-alpha.3.

### Added

- Mobile and tablet layout. Tables that do not fit their space turn into cards: wrapped columns on medium screens, two values per line on phones. The menu slides out and also shows the node wallet, and the header shows the total balance.

### Changed

- New look: dark HOPR blue theme with HOPR yellow accents, a sans-serif font with monospace only for addresses, and smaller unit names next to figures.
- The right hand info bar is gone. Node status and the main balances (node xDAI, safe, safe channels, earned, total) are in the header, and a click on them shows every balance at full precision. The page FAQ opens from "?" in the header.
- INFO page: headline tiles (status, total staked, safe, safe channels, earned, node gas, peers, channels) and compact cards replace the long list of tables. Packets and throughput are merged into one Traffic table.
- Denser tables: shorter rows, numbers right aligned, status pills, "last seen" as relative time, and copy, explorer and row actions highlighted on hover. The "#" column is gone.
- SAFE → NODES: throughput columns show the speed only, the share of the tested speed is in the tooltip.
- Tickets, Configuration, the landing page, dialogs, buttons, inputs and notifications follow the new theme.

### Fixed

- On phones the menu no longer reopens on every page load.

## 5.0.0-alpha.3

Changes since 5.0.0-alpha.2.

### Added

- "Update available" in the header when the UI runs from the Docker image and a newer image has been released. Clicking it shows the `docker rm` / `docker run` commands that replace the container with the new version. Stable installs are only offered stable versions. Checked on load and every 6 hours against the repository's release tags.
- "Last throughput" column in SAFE → NODES, before "24h throughput".

### Removed

- "Latency" and "7d avail." columns from SAFE → NODES. Both are still shown on the INFO page.

### CI

- The Docker workflow is now "Close release". A manual run reads the version from `package.json`, fails if a git tag with that version already exists, pushes the image as `latest` and `<version>` (plus optional extra tags), and then tags the commit with the version.

## 5.0.0-alpha.2

Changes since 5.0.0-alpha.1.

### Added

- Network dashboard stats from network.hoprnet.org: availability (24h / 7d / 30d), latency, first seen and relay throughput for the connected node in a new INFO section, and for every node of the safe as new columns in SAFE → NODES. Polled every 5 minutes; only networks tracked by the dashboard (dufour, piz-palu-prod) are queried.
- Blokli backed channel columns (epoch, ticket index, estimated value) on the incoming and outgoing channels pages, plus closed channels tables.
- Transport section on the INFO page (NAT status, p2p connections, acknowledgements, rejected packets, mixer, path length).

### Changed

- xDai and wxHOPR amounts in the SAFE → NODES and CHANNELS tables and in the right hand info bar are shown in compact form (about 3 significant digits, e.g. `2.08k`), with the full value in a tooltip. Same rules as the HOPR hub.
- Node addresses in the SAFE → NODES and CHANNELS tables are shortened to `0x12345...abcde` with the full address in a tooltip. Copy, explorer link and search keep using the full address.
- "Redeemed" labels renamed to "Earned".

### Dependencies

- Added `numbro` for amount formatting.

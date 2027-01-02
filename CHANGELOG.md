## [6.80.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.80.0...v6.80.1) (2027-01-02)

### 🐛 Bug Fixes

* **offline:** reloading or closing one of several open tabs no longer leaves the others waiting 30 seconds for the device copy, and what that tab had half written is undone; several offline edits of the same record no longer clash with each other when they are sent, and an online save of a record with waiting changes sends those first; the number of root records on the device is remembered across page loads, and rootCount stays null while it is unknown ([1b6602b](https://github.com/carlonicora/nextjs-jsonapi/commit/1b6602beca8aef955ebd974c267bcf225c201bf6))

## [6.80.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.79.0...v6.80.0) (2027-01-02)

### 🚀 Features

* **offline:** an app can keep a second kind of root record of the same module on the device, for example the campaigns a user plays in beside the ones they run; such a kind can be read-only, be read again in full at every sync, skip the copy of online writes, stop its sync when one list is refused, and keep chosen included records; a record the sync no longer receives leaves the device with the links that name it; a sync stops quietly when the user signs out or turns offline mode off, and no longer stores images after that; an image that fails to download is tried again at the next sync; apps that set none of the new options sync as before ([5b02fc0](https://github.com/carlonicora/nextjs-jsonapi/commit/5b02fc088818dc6db52d27fa743440c608d5ac27))

## [6.79.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.78.2...v6.79.0) (2027-01-01)

### 🚀 Features

* the look of the vertical section menu can be used outside the page shell, for the sections of a form: railTriggerClass and railListClass are exported, to be used with <Tabs rail>; the menu itself looks as before ([ca6fed2](https://github.com/carlonicora/nextjs-jsonapi/commit/ca6fed2cda8c266472c665a116aead76b41eca5a))

## [6.78.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.78.1...v6.78.2) (2027-01-01)

### 🐛 Bug Fixes

* on a phone the logo of a company and the picture of a user are above the fields of their forms, which take the whole width; on a wide screen they stay beside them ([77bb5bc](https://github.com/carlonicora/nextjs-jsonapi/commit/77bb5bce6a606f3e0fa5bdcf49caec4b783b2b31))

## [6.78.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.78.0...v6.78.1) (2027-01-01)

### 🐛 Bug Fixes

* on a phone InputGroup is as tall as the input inside it, so the box of a date or money field is no longer shorter than the fields beside it; groups with a text area or a block addon keep their automatic height ([83bdb3f](https://github.com/carlonicora/nextjs-jsonapi/commit/83bdb3f8b370e8cb2a83ae820ca2314df3e95928))

## [6.78.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.77.2...v6.78.0) (2027-01-01)

### 🚀 Features

* PickerField and PickerBox draw the field of a picker, for an app to use in its own pickers; a long name stays on one line and ends in dots, and on a phone the field is as tall as an input; the user and how-to pickers use it, and no longer take the sort of the list behind them; the user picker shows two initials, so a name of three or more words stays inside the circle; a generated picker uses PickerField, has its own sort key, marks the form as changed and mirrors in a right-to-left language ([50ac0f3](https://github.com/carlonicora/nextjs-jsonapi/commit/50ac0f341602cc61d79a397498706cc43f46fde6))

## [6.77.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.77.1...v6.77.2) (2027-01-01)

### 🐛 Bug Fixes

* EndpointCreator encodes the value of every query parameter, so a search for "Rossi & Figli" reaches the API whole, and so does a text with #, + or %; commas and colons stay readable, and keys, ids and paths are not encoded; callers of addAdditionalParam now pass the raw text, because a value they encode themselves is encoded twice; an app that also uses @carlonicora/nja-integrations must update both packages at once ([3637938](https://github.com/carlonicora/nextjs-jsonapi/commit/36379380d190f9d0d49f044ba043f14bcaafd25c))

## [6.77.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.77.0...v6.77.1) (2027-01-01)

### 🐛 Bug Fixes

* a list loads once when the page is drawn again just as its data arrives; the side menu of a page and vertical tabs move with Up and Down, a disabled tab looks disabled, and the active tab of the navigation style is marked; the button that reactivates a user is one button, not one inside another; the rail prop is now on Tabs, no longer on TabsList ([eb7f474](https://github.com/carlonicora/nextjs-jsonapi/commit/eb7f47481d5e1706399fcb0e616ad9876b4ffd5e))

## [6.77.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.76.0...v6.77.0) (2027-01-01)

### 🚀 Features

* an app can set the colour and weight of titles, title icons and the section line apart from its main colour, with the CSS variables --title-color, --title-icon-color, --title-weight and --title-line-color, and the height of the header row with --header-row-min-h; an app that sets none keeps its titles as before; text and notices in billing, the credits tooltip, markdown and text comparison are readable in light and dark mode, an OAuth app shows its status in green or grey and an inactive one is no longer faded; list columns with long text carry the classes list-cell-wrap and list-cell-clamp, for the app to style; a breadcrumb stays on one line and long names end in dots, and a recent page takes up to two lines; a how-to description written in the editor shows as rich text in the list; a failed password reset or invitation shows the error it got ([4c285e3](https://github.com/carlonicora/nextjs-jsonapi/commit/4c285e3a7331f8d3a6039e26fc617beac594e56d))

## [6.76.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.75.0...v6.76.0) (2026-12-31)

### 🚀 Features

* an app can pass its own tab design once, with TabsDesignProvider, and every row of tabs and the section menu follow it; lineTabsDesign is a ready design with labels on a line, where a row too wide for the page scrolls sideways and keeps the focused tab in view; TabsList takes variant="segmented" for a control that chooses a value, which stays a grey box with any design, as the two-factor method, the invoice status filter and the monthly or yearly switch do; an app that passes no design looks as before ([8d9ca56](https://github.com/carlonicora/nextjs-jsonapi/commit/8d9ca569b0d9060e6b5b23edf50e2f40bcb6a714))

## [6.75.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.74.1...v6.75.0) (2026-12-31)

### 🚀 Features

* ContentListGrid takes an emptyState, shown instead of "No results" when the list is empty, as ContentListTable does ([a4650e9](https://github.com/carlonicora/nextjs-jsonapi/commit/a4650e91539acdbe743181b77388d092ab97e5aa))

## [6.74.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.74.0...v6.74.1) (2026-12-31)

### 🐛 Bug Fixes

* pages opened at an address with a language prefix, such as /en, are added to the recent pages, stored without the prefix, and the menu leaves out the page the user is on; the mobile navigation bar highlights the current page there too; useI18nPathname returns the pathname without the language prefix ([08fcd6c](https://github.com/carlonicora/nextjs-jsonapi/commit/08fcd6c124cbd00666de1c299f81e6e1584bfbb0))

## [6.74.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.73.1...v6.74.0) (2026-12-31)

### 🚀 Features

* the buttons of a page are in the row below the title (title.actionBar) on every page of the library, on desktop and phone, and each shows its text there; an icon button outside the row has a name for screen readers; the row is hidden while no button is drawn in it; the details of a user, a company and a how-to no longer repeat the buttons; a module made by the generator puts its buttons in the row too ([2f1708a](https://github.com/carlonicora/nextjs-jsonapi/commit/2f1708a22c29446b3fd7e024115dfbd2e7681f45))

## [6.73.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.73.0...v6.73.1) (2026-12-31)

### 🐛 Bug Fixes

* the web module generator adds a module to Bootstrapper.ts when the allModules object holds nested objects, strings or comments, and says so when it cannot find that object ([ce44018](https://github.com/carlonicora/nextjs-jsonapi/commit/ce440182e05d31c6e940165facbf4fc8111be0e2))

## [6.73.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.72.0...v6.73.0) (2026-12-31)

### 🚀 Features

* an app can choose the key that opens the help menu with shortcutKey, and open and close the menu itself with open and onOpenChange; hasUnsavedEditors, hasSavingEditors and closeAllEditors tell an app whether an open form has unsaved changes or is saving, and close every open form without the warning; the unsaved changes warning also dims a dialog it opens over, and any AlertDialogContent can do the same with dimParentDialog ([202222b](https://github.com/carlonicora/nextjs-jsonapi/commit/202222b6e1ed0967a2df1731ff5c5bfa7baec512))

## [6.72.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.71.0...v6.72.0) (2026-12-30)

### 🚀 Features

* a model can throw MissingRelationError for a linked record the API did not send, and optionalRelation reads such a record as undefined while every other error still shows; the author of a content record throws it ([8cbdacb](https://github.com/carlonicora/nextjs-jsonapi/commit/8cbdacbcac960de8dcc19ed517b65890f439e6f2))

## [6.71.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.70.2...v6.71.0) (2026-12-30)

### 🚀 Features

* a click anywhere on a table row opens what the row's title opens, on desktop as on phones, Cmd-click and middle click open it in a new tab, and rowTarget sends the row somewhere else than its title; a list can have filters with useListFilters and ListFilterBar (a period, a set of options, or a control the app supplies), kept in the page address and sent with every page of the list, with one button that removes them all and a message when no record matches ([d8278f9](https://github.com/carlonicora/nextjs-jsonapi/commit/d8278f9672df9062884ae85a3501156d0165eddc))

## [6.70.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.70.1...v6.70.2) (2026-12-29)

### 🚨 Tests

* **billing:** the price editor spec no longer claims that every text exists, so it finds the generic title of the create form again ([6ace256](https://github.com/carlonicora/nextjs-jsonapi/commit/6ace256ed535eace42efcefdb5899457cd5290c7))

## [6.70.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.70.0...v6.70.1) (2026-12-29)

### 🚨 Tests

* the test suite runs on at most 3 processes, so the machine stays usable during a run ([d66a6c9](https://github.com/carlonicora/nextjs-jsonapi/commit/d66a6c96be28664811b751e0b41470d575c927e0))

## [6.70.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.69.0...v6.70.0) (2026-12-29)

### 🚀 Features

* an app can write its own title and description for the form that creates a record of one type, under common.edit.create.types.<module name>, so Italian can say "Nuovo ordine" and "Nuova fattura"; EditorSheet reads them from its module, CommonEditorHeader from the new optional module prop, and createLabels gives them to other forms; a type without its own texts keeps the generic ones ([21d71e9](https://github.com/carlonicora/nextjs-jsonapi/commit/21d71e914fd71d25172ae89b97a971aaecd90d9f))

## [6.69.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.68.1...v6.69.0) (2026-12-29)

### 🚀 Features

* ContentTableSearch takes an optional term, the text the box shows as already searched, so a page can put back the last search that worked after a load fails, while text typed since then stays and is searched; the calendar of FormDateTime opens on the month of the value when another field has changed it ([83662ee](https://github.com/carlonicora/nextjs-jsonapi/commit/83662ee06ea2bd5c783c58269beddfd328ee3c21))

## [6.68.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.68.0...v6.68.1) (2026-12-29)

### 🐛 Bug Fixes

* **generator:** a module from generate-web-module compiles and its forms save: numbers, dates and yes/no fields get their own control instead of a text box, a record with a date and time can be saved, an empty optional date stays empty instead of becoming today, relationships with an alias and modules that extend Content find their texts and types, and the delete dialog names two-word entities ([2aadb44](https://github.com/carlonicora/nextjs-jsonapi/commit/2aadb445365af8700c4fc36519587b082075a1cd))

## [6.68.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.67.0...v6.68.0) (2026-12-29)

### 🚀 Features

* **phone:** a form opened from the page header, a list's title bar or the details panel stays open with its text when the width passes 768 px, and so do a list's search and filters; the list title bar moved out of the table, which is now named by it; the details panel is no longer a sheet on phones, its content is mounted while closed, and a closed panel can no longer be reached by keyboard; CurrencyInput takes an aria-label ([5a43a12](https://github.com/carlonicora/nextjs-jsonapi/commit/5a43a120eeb608f05dbbd6acf8acf4cec8cc3fa4))

## [6.67.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.66.0...v6.67.0) (2026-12-28)

### 🚀 Features

* **phone:** below 768 px, lists show each record as a two-line row instead of columns that run off the screen, with a sort menu for the sortable columns; phoneLayout="table" keeps the columns, and meta.phone on a column says where it goes in the row; buttons, dialog close buttons and calendar days are 44 px tall, page content no longer stretches past the screen, and controls that appeared on hover are always visible; the new text ui.buttons.sort is optional; CommonDeleter takes phoneLabel to draw a full-width button on phones; nothing changes on desktop ([9548344](https://github.com/carlonicora/nextjs-jsonapi/commit/9548344fd8a5cf8310246ff33a3d5f6ff1e66402))

## [6.66.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.65.0...v6.66.0) (2026-12-28)

### 🚀 Features

* **forms:** form fields connect their label, description and error to the control, so a click on a label focuses the input or toggles the checkbox or switch, screen readers announce all three, and a picker with an error gets a red border; FormFieldWrapper takes labelFor and passes the control's ids to its children; the user search ignores answers to older queries, can be retried after a failure, and its clear icon is now a button; refresh() on a list replaces a load that is still running; AuditLogService.findActivityByEntity takes fetchAll for the whole history; UserProvider and UserDeleter take a text for the delete confirmation ([a91a34a](https://github.com/carlonicora/nextjs-jsonapi/commit/a91a34a402d157b2d409fde5f3534e725007ede8))

## [6.65.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.64.2...v6.65.0) (2026-12-24)

### 🚀 Features

* **lists:** useDataListRetriever has a reload() that reads the list again in place: the rows on screen stay until the new ones are ready, as many rows as were shown are fetched again, a reload asked while another load runs starts once that load ends, and a failed reload keeps the rows and sets error ([207b456](https://github.com/carlonicora/nextjs-jsonapi/commit/207b456adbda80e3140f6065c020b62c4355fb53))

## [6.64.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.64.1...v6.64.2) (2026-12-23)

### 🐛 Bug Fixes

* **forms:** pressing Escape as soon as the unsaved changes question appears in an editor sheet now dismisses the question; before, the sheet took the key while it still had the focus and the question stayed open ([5400b2f](https://github.com/carlonicora/nextjs-jsonapi/commit/5400b2f67ab4877607a7b9877e274b1f9c5f6559))

## [6.64.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.64.0...v6.64.1) (2026-12-22)

### 🐛 Bug Fixes

* **forms:** a field cleared with undefined shows as empty at once instead of going back to the stored value on screen, in every form field and entity picker built on FormFieldWrapper ([1910a08](https://github.com/carlonicora/nextjs-jsonapi/commit/1910a082195aa2c4952df38ea6045b275cddeb36))

## [6.64.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.63.0...v6.64.0) (2026-12-21)

### 🚀 Features

* **assistant:** an assistant message carries its figure results (figureResults); the answer shows above the text how each figure read the question ("Ho letto la domanda così: …"), a new Figures tab in the sources lists each result with its totals, groups and a link to the page that shows the same figure, and the tab's count names the records a single result read, such as "Figures (14 orders)"; handbook messages never carry figures ([0a74cc0](https://github.com/carlonicora/nextjs-jsonapi/commit/0a74cc0d9beb2fa9984c7675f15f01defad585f4))

## [6.63.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.62.0...v6.63.0) (2026-12-21)

### 🚀 Features

* **tables:** a list whose load failed shows "could not load" (ListLoadError, ui.error_states.load_failed) in place of its empty state and of rows held from an earlier load, through the retriever's new error, cleared by the next successful load; a list still waiting for its first answer shows skeleton lines (ListLoading) in place of "no results", while a list not ready to load keeps its empty state and rows held during a later load stay visible; ContentListGrid does the same and its empty text is translated; useUrlRewriter takes merge, which keeps the current query string and hash, overwrites the given parameters, removes those given as empty, and replaces history unless mode is push; RoundPageContainer uses it, so a tab change keeps every other URL parameter; usePageUrlGenerator writes an array parameter as repeated keys ([071e56b](https://github.com/carlonicora/nextjs-jsonapi/commit/071e56b54389ba0553c43fa43a3403fc3b906cac))

## [6.62.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.61.0...v6.62.0) (2026-12-20)

### 🚀 Features

* **tables:** ContentListTable takes summaryRows, extra rows under the summaryCells row shown whether or not the table has rows, and a summary row marked isDataRow, such as a no-category group, hides the empty state; RoundPageContainer leaves no gap between the header and the tabs on a full-width page ([529b465](https://github.com/carlonicora/nextjs-jsonapi/commit/529b465f8075ad6d9cd7480c6e09f745d4ae2ad5))

## [6.61.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.60.0...v6.61.0) (2026-12-20)

### 🚀 Features

* **tables:** ContentListTable takes summaryCells and adds a totals row under the last row; DateRangeSelector takes disabledAfter, which blocks days after a date, and triggerTestId, as does CompanyConfigurationEditor; a module's model must now be a model class, so a null or a service class fails to compile, and a module that only carries a page or a permission leaves model out; the Referral module no longer sets its service as the model; useDebounce drops a waiting call when the component unmounts ([9b9f452](https://github.com/carlonicora/nextjs-jsonapi/commit/9b9f452b89080b3cacb560faa9ab1000f59a256d))

## [6.60.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.59.0...v6.60.0) (2026-12-19)

### 🚀 Features

* **ai-connection:** chat connections show a "Don't send temperature" switch, saved as omitTemperature, for endpoints that refuse a temperature ([00c2353](https://github.com/carlonicora/nextjs-jsonapi/commit/00c23538c77bbbaafbb4d84ab73635e2df6801ac))

## [6.59.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.58.0...v6.59.0) (2026-12-18)

### 🚀 Features

* **permissions:** the library exports CoreModuleId, a copy of the API's section ids, and the assistant, AI connection, chunk, email automation, audit log, email blast, handbook, push, RBAC, content, token usage, referral, waitlist, OAuth, analytics, auth, two-factor, passkey, Discord and account deletion modules use the id of the API section that guards their routes; the OAuth settings tab now also needs Read on the OAuthClient section ([5079a4c](https://github.com/carlonicora/nextjs-jsonapi/commit/5079a4c664244cb0652030898c26c6c9861f010b))

## [6.58.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.57.0...v6.58.0) (2026-12-18)

### 🚀 Features

* **billing:** the Billing module and the eleven Stripe modules use the API's Billing section id 8db0b573-9ba3-48c9-8a2d-6f093d339048, exported as BILLING_SECTION_MODULE_ID, so the Billing settings tab, the admin Products tab and the product page's Prices tab follow the API's grants instead of ids no app seeds ([04f4400](https://github.com/carlonicora/nextjs-jsonapi/commit/04f4400d86bc646969fc608516ab18fb18332e61))

## [6.57.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.56.0...v6.57.0) (2026-12-17)

### 🚀 Features

* **containers:** RoundPageContainer hides a tab when the user lacks its modules (Read, or the tab's action) and opens the requested or first visible tab instead; ContentListTable keys every row by its record id, so a row's state stays with its record when rows reorder; picking or clearing a user in UserSelector marks the form changed; the OAuth client card carries test ids ([2e51994](https://github.com/carlonicora/nextjs-jsonapi/commit/2e519946c6bae27fd81d25f00f6a760bf4f46e47))

## [6.56.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.55.1...v6.56.0) (2026-12-11)

### 🚀 Features

* **permissions:** checkPermissions follows a scoped path through the record's JSON:API relationships first, then its getters, so "owner|users" works when a getter name differs from the relationship name; a getter that throws or a value that is not a string answers false instead of crashing the page ([5b4039c](https://github.com/carlonicora/nextjs-jsonapi/commit/5b4039ce1f0a4d3fe2d321803639cdef569691a0))

## [6.55.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.55.0...v6.55.1) (2026-12-10)

### 🐛 Bug Fixes

* **forms:** an editor sheet cannot be closed while its form is saving (Escape, overlay, close button, Cancel and Discard are ignored until the save ends), so a save still running can no longer write into the next record opened in the same editor ([bec8848](https://github.com/carlonicora/nextjs-jsonapi/commit/bec88489e2745f6f3d90ba49cda44d674fbbdec0))

## [6.55.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.54.0...v6.55.0) (2026-12-07)

### 🚀 Features

* **forms:** FormTime picks a time of day as "HH:mm" in a popover of hour and minute selects (5-minute steps, 24 or 12-hour by locale), shows "Aggiungi ora" while empty, clears to empty, and keeps a stored minute that is not on a 5-minute step instead of rounding it ([1e3e766](https://github.com/carlonicora/nextjs-jsonapi/commit/1e3e7667d83a15e081da35d06baed14b3672ed5a))

## [6.54.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.53.1...v6.54.0) (2026-12-07)

### 🚀 Features

* **assistant:** AssistantThread takes an optional scrollKey and scrolls the newest message into view again when it changes, so a host whose content under the thread grows after the first scroll (a composer replaced by a taller card) no longer leaves the newest message hidden under it ([3cfe2a6](https://github.com/carlonicora/nextjs-jsonapi/commit/3cfe2a691f4c3d5ea2bf26c9d9943822db1a43c2))

## [6.53.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.53.0...v6.53.1) (2026-12-04)

### 🐛 Bug Fixes

* **tests:** simplify render call in AssistantThread test for smoother readability ([c92c7fb](https://github.com/carlonicora/nextjs-jsonapi/commit/c92c7fbc0d1088bb8f4969c1eeb8f2b29082a490))

## [6.53.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.52.0...v6.53.0) (2026-12-04)

### 🚀 Features

* **assistant:** a reopened thread shows its newest messages instead of only the first 25, and scrolling to the top loads older ones page by page without moving the message being read; AssistantMessageService.findByAssistant reads newest first and takes an offset, AssistantProvider takes dehydratedHasOlderMessages and exposes hasOlderMessages, loadingOlderMessages and loadOlderMessages, and opening a thread jumps to its newest message instead of scrolling smoothly ([363ef71](https://github.com/carlonicora/nextjs-jsonapi/commit/363ef713f7d1b71c093b7edd5e8c5e3e839a8ad4))

## [6.52.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.51.0...v6.52.0) (2026-12-04)

### 🚀 Features

* **assistant:** the approval card shows a link proposal's relationship, its records and the record it replaces, lets the user edit text stored on the link before approving, and shows a delete as a "<Type> to delete" box naming the record; the server's English summary line shows only on a card with no details box ([765528f](https://github.com/carlonicora/nextjs-jsonapi/commit/765528ffcec282491f3f4600a80bf8b1802aa6d3))

## [6.51.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.50.1...v6.51.0) (2026-12-03)

### 🚀 Features

* **assistant:** the approval card shows a link to a record not created yet as a "new" chip that is never looked up or clickable, and shows read-only rich-text rows as documents with their links instead of markup; BlockNoteEditor and ProposedTextField take pendingMentionLabel, and AssistantAction.documentAttributes parses proposal attributes into documents ([4d2c11e](https://github.com/carlonicora/nextjs-jsonapi/commit/4d2c11ed7900bf03be06247015c619b7fedf6642))

## [6.50.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.50.0...v6.50.1) (2026-12-03)

### 🐛 Bug Fixes

* **referral:** ReferralWidget no longer crashes when referral is switched on or off while it is on screen; it now checks the setting after its last hook ([621fe8d](https://github.com/carlonicora/nextjs-jsonapi/commit/621fe8d09c175de55fc517a20d17c970112c4160))

## [6.50.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.49.1...v6.50.0) (2026-12-03)

### 🚀 Features

* **company:** the company page and editor no longer show or edit fiscal data; the Company model drops fiscal_data, and FiscalDataDisplay, ItalianFiscalData, ItalianFiscalDataDisplay, parseFiscalData and their fiscal field messages are removed ([9bae48e](https://github.com/carlonicora/nextjs-jsonapi/commit/9bae48e5a0d3125a8dbc79daaac0d89cd3ddc1dc))

## [6.49.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.49.0...v6.49.1) (2026-12-02)

### ♻️ Chores

* **deps:** @types/node is now ^24.19.4, so the types match the Node 24 runtime instead of offering Node 26 APIs ([74c056f](https://github.com/carlonicora/nextjs-jsonapi/commit/74c056f5f1f3eab8faa0f22614057055a3d779df))

## [6.49.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.48.0...v6.49.0) (2026-12-02)

### 🚀 Features

* **ai-connection:** the admin AI connections page shows a Decisions card, last, for the new decision connection type; each type card carries data-testid ai-connection-type-<type>; usage labels and descriptions for the decision and document AI usage types, in English and Italian ([c7c2299](https://github.com/carlonicora/nextjs-jsonapi/commit/c7c22992ff1422af76b289353e958123253c5cb8))

## [6.48.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.47.0...v6.48.0) (2026-11-30)

### 🚀 Features

* **auth:** with configureAuth renewPath set, a browser call refused with "Token expired" renews the token through a GET of that path and is resent once; the socket renews an expiring token before each connect and reconnect; a sign-in that is over, or a sign-out in another tab, reloads the page once so the user lands on login. Without renewPath nothing changes ([10edf8b](https://github.com/carlonicora/nextjs-jsonapi/commit/10edf8b3f39b53ad3bc5cf43cf74925747db8fdc))

## [6.47.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.46.0...v6.47.0) (2026-11-28)

### 🚀 Features

* **editor:** a BlockNote field shows its own text, at about its final height, while the editor code loads, so the page no longer grows and shifts under the pointer when the editor mounts; the server renders that text too ([89e0f62](https://github.com/carlonicora/nextjs-jsonapi/commit/89e0f621e5f9d8d039504c8d9293cdb37d737d6e))

## [6.46.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.45.2...v6.46.0) (2026-11-28)

### 🚀 Features

* **round-page:** the page title takes elementSuffix, shown next to the record name in the header (for a status badge, say); offline sortRanks also accept { field, ranks }, which sorts a key by another attribute, ranks a missing value by its null entry and lets several values share one rank ([3395679](https://github.com/carlonicora/nextjs-jsonapi/commit/3395679b2524bfa861bc88ff295f3b898aeb3b24))

## [6.45.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.45.1...v6.45.2) (2026-11-26)

### 🐛 Bug Fixes

* **notification:** reading notifications in one tab now clears the unread badge in every other open tab, browser and device of the same user; the socket context carries readNotificationIds from the API's notifications:read event, useNotificationSync applies them, and NotificationContext.applyReadNotifications reloads the list only when one of those ids is still unread there ([c716f89](https://github.com/carlonicora/nextjs-jsonapi/commit/c716f89520734c6800b53364dde89d081838447f))

## [6.45.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.45.0...v6.45.1) (2026-11-23)

### 🐛 Bug Fixes

* **dialog:** a dialog opened from a sheet or from another dialog now dims what is behind it and closes when you click outside it, like a dialog opened from the page ([38323a0](https://github.com/carlonicora/nextjs-jsonapi/commit/38323a0d09e272cb5806ba6ae5579be9d338d217))

## [6.45.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.44.1...v6.45.0) (2026-11-21)

### 🚀 Features

* **assistant-action:** on a pending create approval card the user can edit the proposed text and rich-text fields before approving, and Approve sends only the changed values; the new ProposedTextField shows a proposed rich text aligned with the one-line fields; the assistant thread takes renderBesideMessage, which puts content beside each message in a two-column row from lg up, hideSources, which hides the sources and suggested questions under each reply, and initialContentBlocks for the composer; a JSON:API answer whose data is null now returns data undefined instead of failing to rehydrate ([3fc1829](https://github.com/carlonicora/nextjs-jsonapi/commit/3fc1829077b0e1dcb55b92020fdeafc901924606))

## [6.44.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.44.0...v6.44.1) (2026-11-18)

### 🐛 Bug Fixes

* **assistant-message:** bulleted and numbered lists in an assistant answer show their bullets, numbers and indent again, instead of plain lines ([db3d718](https://github.com/carlonicora/nextjs-jsonapi/commit/db3d718a5dc3060198b2c92207ce2114ec024ce9))

## [6.44.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.43.0...v6.44.0) (2026-11-18)

### 🚀 Features

* **skill:** apps that register the Skill module get Assistant skills on screen: a Skills list and editor for a company's own, copied and switched-off skills (SkillListContainer), and an Administration page (SkillsAdminContainer) that manages the global skills or, through a company picker, any one company's skills; in the rich Assistant message box / opens a menu of the active skills and never the editor's heading and block menu, in the plain box it opens the skills menu on the step-by-step Assistant, and answers show small labels with the skills they used; EntitySelector takes noneLabel, a first entry that clears the pick, and the AI connections and token-usage company filters are now that searchable picker, so every company can be found on the server; TokenUsageAdminFilterBar no longer takes companies and useTokenUsageAdmin no longer returns it; FormTextarea takes disabled; an AssistantProvider whose defaultOperatorMode changes after mount moves a new conversation to that Assistant ([b8784d4](https://github.com/carlonicora/nextjs-jsonapi/commit/b8784d416d5d672cc4547226aa0f296a837678e4))

## [6.43.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.42.1...v6.43.0) (2026-11-17)

### 🚀 Features

* **notifications:** NotificationModal takes showPushPrompt, which adds a "Turn on browser notifications" row with a Turn on button to the bell popover while the browser permission is still undecided; usePushNotifications now returns supported, permission, busy, enable and refreshPermission, and PushNotificationProvider shares them with the modal; the new unsubscribeFromPush clears the push_registered_ keys and unsubscribes the browser within 2 s, and Logout calls it before signing out, so a logged-out browser stops getting that user's notifications ([8db89a6](https://github.com/carlonicora/nextjs-jsonapi/commit/8db89a65afff0a1839d9143e2ec521abcb1a1983))

## [6.42.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.42.0...v6.42.1) (2026-11-16)

### 🐛 Bug Fixes

* **deps:** the library now builds on @xyflow/react 13, BlockNote 0.57, @hookform/resolvers 7, i18next 27, the new Stripe browser packages and tsup 9; the email automation canvas uses React Flow 13's change sets; server-side BlockNote HTML and Markdown rendering works again on 0.57 and still leaves no window or document on the server's globals ([d28291e](https://github.com/carlonicora/nextjs-jsonapi/commit/d28291e73c6c2fee54479bbbc8fe922019fa85e8))

## [6.42.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.41.0...v6.42.0) (2026-11-16)

### 🚀 Features

* **forms:** CurrencyInput takes an optional decimalSeparator; with "," it shows the value as 600,50, reads 1.234,5 as 1234.50 and 1.000 as one thousand, and still accepts a dot as the decimal; without it the input behaves as before ([16efa6f](https://github.com/carlonicora/nextjs-jsonapi/commit/16efa6fcc8c0d5a850de02a5451ed744ac4dcdb4))

## [6.41.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.40.0...v6.41.0) (2026-11-16)

### 🚀 Features

* **analytics:** the admin analytics tiles sit on one row, and each tab shows a unique visitors or unique users per day chart above Over time, one point per picked day, counted for that tab's audience only; DateRangeSelector applies a one-day range picked by clicking the same day twice and takes an optional initialRange, which the analytics filter bar uses to show the page's real window and sends the end of the last picked day instead of its midnight ([bf2bc95](https://github.com/carlonicora/nextjs-jsonapi/commit/bf2bc9593a6adfe65b6185c9c6fe408edae7f855))

## [6.40.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.39.0...v6.40.0) (2026-11-15)

### 🚀 Features

* **billing:** AdminCompanyContainer showBilling draws the admin company page as vertical tabs (Details, Subscription, Payments, Users), the subscription in standard detail rows and the payments in the standard table, with plans shown by their price name; cellDate takes optional emptyText and testId; in the offline store a page now acts only on database leases it asked for, so a third open page no longer releases another page's lease ([64c37a8](https://github.com/carlonicora/nextjs-jsonapi/commit/64c37a8af98b3c59280c9221dbffc8a572d87119))

## [6.39.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.38.0...v6.39.0) (2026-11-15)

### 🚀 Features

* **billing:** the admin company page can show the company's subscription and every payment with the total paid, switched on with AdminCompanyContainer showBilling; the companies list takes an optional fields prop that can add Plan, Status and Next date columns, and its Created column now sorts; the invoice dialog takes readOnly to hide Retry payment and View in Stripe; the company details block no longer draws its own title, and the page header draws the page name as a heading ([22285fb](https://github.com/carlonicora/nextjs-jsonapi/commit/22285fbc49e3d632200b54840a545eac9d335f84))

## [6.38.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.37.1...v6.38.0) (2026-11-15)

### 🚀 Features

* **analytics:** the admin analytics page has two tabs, Site visitors and App users; Site visitors adds most viewed, entry and exit page lists and App users a most used pages list; the Section filter and the daily-uniques chart, model and service method are removed; the admin service and models take an audience instead of a section ([905ebd4](https://github.com/carlonicora/nextjs-jsonapi/commit/905ebd4199f8b60cfe2387380b7d39f1e9079420))

## [6.37.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.37.0...v6.37.1) (2026-11-15)

### 💎 Styles

* **tests:** format JSX in BlockNoteEditorMentionSuggestionMenu setup for better readability ([b34e6a9](https://github.com/carlonicora/nextjs-jsonapi/commit/b34e6a972f5cb3a0926b625365cb971c588d11af))

## [6.37.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.36.0...v6.37.0) (2026-11-15)

### 🚀 Features

* **mentions:** the mention search takes an optional offset, and a custom suggestion menu reads useMentionLoadMore to fetch the next page of the current query; MENTION_PAGE_SIZE gives the page size; editors, FormBlockNote and the assistant composer type mentionSearchFn as MentionSearchFn; a search that ignores the offset works as before ([3127eb1](https://github.com/carlonicora/nextjs-jsonapi/commit/3127eb14c714962b49fcbca90ca10967b99040be))

## [6.36.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.35.0...v6.36.0) (2026-11-14)

### 🚀 Features

* **offline:** offline list answers read the JSON:API sort; sortRanks orders a field by its position in a list of values, an unset value last when ascending; sortFields limits the fields a sort may name and answers 400 "Invalid sort" for any other; ListOptions and OfflineTypeConfig take both; without a sort the answer is the same as before ([b26ea73](https://github.com/carlonicora/nextjs-jsonapi/commit/b26ea734de08b86386c598614f05742482f783e9))

## [6.35.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.34.1...v6.35.0) (2026-11-13)

### 🚀 Features

* **assistant:** AssistantProvider takes a clientContext it sends with every user message and a newThreadTitle for the threads it creates; AssistantThread takes renderAfterMessage to show the host's content after a message; AssistantBlockNoteComposer takes a placeholder ([b2568af](https://github.com/carlonicora/nextjs-jsonapi/commit/b2568af3e5f99ca58c3800043026b3d1ca3982a4))

## [6.34.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.34.0...v6.34.1) (2026-11-13)

### 🐛 Bug Fixes

* **forms:** an edit EditorSheet no longer calls onReset while rendering, so an editor whose onReset sets its own state (UserEditor clearing its roles) no longer triggers the React warning "Cannot update a component while rendering a different component"; the first open still shows the entity's current values ([fd94c89](https://github.com/carlonicora/nextjs-jsonapi/commit/fd94c894aff3e6103547ad2cfe45eb5285aaa5c4))

## [6.34.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.33.0...v6.34.0) (2026-11-12)

### 🚀 Features

* **models:** a value on a relationship no longer replaces a model's own getter of the same name, and a model reads it with relationshipMeta; apps must read an edge value through relationshipMeta in any model getter that shares its name with an edge field; docs/UPGRADING.md lists what changed ([e738769](https://github.com/carlonicora/nextjs-jsonapi/commit/e738769e87dc7d79533afe821c947aa3bfc275e7))

## [6.33.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.32.2...v6.33.0) (2026-11-12)

### 🚀 Features

* **tables:** a column opts into sorting with sortable: true on cellText, cellLink, cellDate and cellDateTime (sortFields when the stored fields differ); a header click sorts the whole list on the server through the list retriever, which keeps the sort in the page address under sort[<module>] and refetches from page 1; ContentListTable takes sortMode "client" with sortKey and an optional clientSort for small, fully loaded tables; useDataListRetriever takes sortKey and defaultSort and returns sort, defaultSort and setSort (optional on the type, so hand-built retrievers still compile and show plain headers); the users, roles, companies, content, notifications, waitlist, Stripe products, prices and coupons, blog posts, email automations and blasts, how-tos and referrals tables sort by their columns ([b568b90](https://github.com/carlonicora/nextjs-jsonapi/commit/b568b90117e30277225b4047a2b715f5cafe4631))

## [6.32.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.32.1...v6.32.2) (2026-11-11)

### 🐛 Bug Fixes

* **calendar:** the calendar accessible names (previous and next month, month and year pickers, day buttons, today, selected, week numbers) now follow the app language through new ui.calendar keys in English and Italian, instead of always English; a labels prop from the caller still wins ([6f0e6ac](https://github.com/carlonicora/nextjs-jsonapi/commit/6f0e6aca86ba1175c1125f6ff8b73785b9b21e27))

## [6.32.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.32.0...v6.32.1) (2026-11-11)

### 🐛 Bug Fixes

* **auth:** server permission checks (ServerSession.hasPermissionToModule and checkPermission) now read the user's modules from users/me/full once per request instead of the modules cookie, which browsers dropped once it passed 4096 bytes and which left non-admin users refused on every page; updateToken no longer receives or writes modules, TokenParams has no modules field, and removeToken still deletes the cookie older sessions carry ([f9bfd7c](https://github.com/carlonicora/nextjs-jsonapi/commit/f9bfd7c44b172a9165049530a21d9bd60a70a2a1))

## [6.32.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.31.0...v6.32.0) (2026-11-09)

### 🚀 Features

* **auth:** Logout takes an optional redirectTo, a path inside the app where the browser goes once logged out, so a page can log the user out and bring them back to it after the next login; without it the logout still goes to the home page ([33add46](https://github.com/carlonicora/nextjs-jsonapi/commit/33add46a1d43f3d10819dfd243ad4d702cfb5e09))

## [6.31.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.30.0...v6.31.0) (2026-11-09)

### 🚀 Features

* **auth:** the register form hides the Terms and marketing boxes on a valid invite and logs the user in right after sign-up instead of asking them to confirm their email; configureLogin takes requireCompanyName (default true), and false removes the company field from every sign-up; Login and Register share the after-login step through useCompleteLogin; PendingRegistration has hasInvite; AuthService.completeOAuthRegistration takes optional consent and now sends a JSON:API body through callApi, which needs the matching nestjs-neo4jsonapi release; the register form fields carry data-testid attributes and GdprConsentSection takes a testId ([fb02a44](https://github.com/carlonicora/nextjs-jsonapi/commit/fb02a44572baa7c7c27b5404dc6e6a56b776cae5))

## [6.30.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.29.1...v6.30.0) (2026-11-08)

### 🚀 Features

* **forms:** while an EditorSheet saves, its submit button shows a spinner and "Saving..." instead of Create or Update, so a slow save no longer looks like a click that did nothing; the button stays disabled as before; adds the ui.buttons.saving key in English and Italian ([454239b](https://github.com/carlonicora/nextjs-jsonapi/commit/454239bac20fae8162a71d36ec9d65c6734ea8a7))

## [6.29.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.29.0...v6.29.1) (2026-11-08)

### 🐛 Bug Fixes

* **forms:** an edit EditorSheet now loads the entity's current values the first time it opens, instead of the values from when the page loaded; content changed on the page since then (for example autosaved text) shows in the form and is no longer saved back over by Update ([23607c3](https://github.com/carlonicora/nextjs-jsonapi/commit/23607c372c0274d202343d8d5a162ebb26752492))

## [6.29.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.28.0...v6.29.0) (2026-11-08)

### 🚀 Features

* **editors:** a mention resolver can return hoverFrameless so the mention popup adds no background, border or padding of its own and caps its height to the screen, for hover content that draws its own surface; a mention shown with hover cards switched off now carries data-mention-link, so the app can style it like other mentions instead of the browser default; isDocumentEmpty is exported from the editors entry point; without the new flag the popup renders as before ([db74a80](https://github.com/carlonicora/nextjs-jsonapi/commit/db74a80d0f70cd73b47e341d0737ac2b78bb6138))

## [6.28.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.27.0...v6.28.0) (2026-11-08)

### 🚀 Features

* **containers:** RoundPageContainer takes an optional detailsSurface prop; "muted" paints the Details panel on the recessed surface (bg-muted, page ground in dark mode) with p-3 padding on desktop and in the mobile sheet, so cards inside it stand out; the default is unchanged; DetailField takes an optional valueClassName for the value element ([69cc158](https://github.com/carlonicora/nextjs-jsonapi/commit/69cc158f51e179efa9f7595da5f8f577cc8931b4))

## [6.27.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.26.0...v6.27.0) (2026-11-07)

### 🚀 Features

* **containers:** RoundPageContainer opens the Details panel by default when the page card is wide enough to show it beside the content column at full width; the measurement uses the card's real width, so it counts the left sidebar whether open, collapsed to icons or absent, and adds the section list on rail pages; a stored open or closed choice still wins, and the default is decided once on load ([39361d9](https://github.com/carlonicora/nextjs-jsonapi/commit/39361d90790f882d6785b5cabbcefec117dc151b))

## [6.26.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.25.0...v6.26.0) (2026-11-07)

### 🚀 Features

* **toast:** showToast and showError take an optional cancel button, sonner's second button shown beside the action, so a toast can offer two choices such as "Add note" and "Undo"; existing calls are unchanged ([ba27c90](https://github.com/carlonicora/nextjs-jsonapi/commit/ba27c90a0a2bd4a11cb9417bc8d7c55bf2607b32))

## [6.25.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.24.0...v6.25.0) (2026-11-07)

### 🚀 Features

* **dates:** dates and times follow the browser's regional format when its language matches the app language; ServerSession.read() now returns the Accept-Language header, DateLocaleProvider (exported from contexts and from the new date-locale entry) resolves the locale, and useDateFormatter formats every library date with named styles; FormDateTime shows a 12-hour clock with an AM/PM select where the locale uses one, the date pickers start the week on the locale's first day, dateFormatLocale returns the app language instead of forcing en-GB, NotificationToast takes the date-locale source as its fifth argument, and "x ago" text is worded by Intl in every language ([1582acf](https://github.com/carlonicora/nextjs-jsonapi/commit/1582acff8e3ae2b795680869eb5da0112d4895c0))

## [6.24.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.23.0...v6.24.0) (2026-11-07)

### 🚀 Features

* **editor:** EditorSheet takes an optional onSubmitError; when it returns true for a failed save the generic "could not save" toast is skipped so the editor can show its own message, and the sheet stays open with the user's input either way ([e7e99d4](https://github.com/carlonicora/nextjs-jsonapi/commit/e7e99d4dcedbd9b45d2d2145714f7d350bcb2c78))

## [6.23.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.22.0...v6.23.0) (2026-11-07)

### 🚀 Features

* **discord-connection:** models and services for discord-connections, discord-connect-intents and discord-connect-confirmations, registered under the DiscordConnection, DiscordConnectIntent and DiscordConnectConfirmation keys; callApi takes an optional credentials value that reaches fetch, so a request can store a cookie the API sets; isDiscordAuthEnabled is now exported from the package root ([332dec5](https://github.com/carlonicora/nextjs-jsonapi/commit/332dec5b02a02cf85eb0ce6e9244c2645a1726eb))

## [6.22.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.21.0...v6.22.0) (2026-11-06)

### 🚀 Features

* **editor:** the Edit button in a page's action bar is now a primary button, as is the Edit button on the OAuth client page; the user page shows Delete and Edit in the action bar with their labels instead of as icons in the title row ([bace359](https://github.com/carlonicora/nextjs-jsonapi/commit/bace3593a9353fe75a898bbb3f1fedf3e7bd6cc8))

## [6.21.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.20.6...v6.21.0) (2026-11-06)

### 🚀 Features

* **layout:** RoundPageContainer reads a new --app-footer-h value, so a page stays above a panel fixed to the bottom of the screen; a full-height page shrinks by it and a page that grows with its content gets it as bottom margin; PopoverContent takes a container, so a popover opened inside a drawer or dialog that traps focus can be typed in ([3452886](https://github.com/carlonicora/nextjs-jsonapi/commit/34528861588ba248f0043bc489e16705a5269f01))

## [6.20.6](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.20.5...v6.20.6) (2026-11-05)

### 🐛 Bug Fixes

* **build:** type declarations are now written by tsc, one file per source file, instead of tsup's bundled pass, so the build needs about 1 GB of memory instead of running out at 8 GB and takes seconds instead of minutes; the four server entries now point their types at server-entry.d.ts ([44963ac](https://github.com/carlonicora/nextjs-jsonapi/commit/44963aceb13ee539983c67539f22c00a03d54eda))

## [6.20.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.20.4...v6.20.5) (2026-11-05)

### 🐛 Bug Fixes

* **analytics:** the tracker now posts page views to /wayfinding instead of /analytics/events, because the EasyPrivacy rule /analytics/event (on by default in uBlock Origin) blocked them; needs the matching nestjs-neo4jsonapi release ([c8b8482](https://github.com/carlonicora/nextjs-jsonapi/commit/c8b848293382e0d2c6c0ab8d72b19e31d15afb5c))

## [6.20.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.20.3...v6.20.4) (2026-11-05)

### 🐛 Bug Fixes

* **editor:** a read-only editor no longer drops a last paragraph that holds only a mention, a link or nested blocks; it still trims trailing paragraphs that are empty or only spaces, and removeTrailingEmptyBlocks and isDocumentEmpty are now exported from the editor options ([4c8a4ac](https://github.com/carlonicora/nextjs-jsonapi/commit/4c8a4accaf3ee6783e82ef384319c3ae86319978))

## [6.20.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.20.2...v6.20.3) (2026-11-05)

### 🐛 Bug Fixes

* **editor:** loading the parent's text no longer reports a change, so a page whose text is stored in a shorter block shape no longer saves on every view (and offline no longer queues a change); suggested changes in diff mode are still reported, with whether any are unresolved ([9eeb304](https://github.com/carlonicora/nextjs-jsonapi/commit/9eeb304914ad387902d2864919f0ffa73e1d2e96))

## [6.20.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.20.1...v6.20.2) (2026-11-04)

### 💎 Styles

* **tests:** format the rehydration and offline sync specs ([132cf15](https://github.com/carlonicora/nextjs-jsonapi/commit/132cf15c1844579474ab484dfe235f4e068174bd))

## [6.20.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.20.0...v6.20.1) (2026-11-04)

### 🐛 Bug Fixes

* **pwa:** under next dev the service worker fetches /_next/static/ from the network first and refreshes its cache, falling back to the cache only offline, because dev chunks keep their file names when their content changes and a cache-first copy served an earlier build's code ([c01dc32](https://github.com/carlonicora/nextjs-jsonapi/commit/c01dc3246c0d266a04ec1bb93bec71b2a542328a))
* **rehydration:** a resource reached again through another relationship in the same response reuses the model already built instead of being rebuilt along every path, so a densely linked included (an offline answer's campaign, PCs, locations, scenes...) no longer grows memory exponentially and crashes the tab; the top-level resources are still built whole, and a reused model keeps the relationships it read the first time ([32cfea2](https://github.com/carlonicora/nextjs-jsonapi/commit/32cfea2b19a257c115cbb3f198a5e66f370b24f9))

### ⚡ Performance Improvements

* **offline:** a root record's sync fetches its records four requests at a time after the root record itself, instead of one after another; the number of requests is unchanged, a 403 or 404 still skips only that read, and any other failure still stops the sync with nothing written ([15569f6](https://github.com/carlonicora/nextjs-jsonapi/commit/15569f6392096a94adf453a92c59174eb271a9de))

## [6.20.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.19.0...v6.20.0) (2026-11-04)

### 🚀 Features

* **analytics:** Admin › Analytics shows two line charts below Over time, unique visitors per day and unique users per day, one point per day of the picked range whatever the section or Day / Week / Month filter says; today's segment is dotted and its point hollow while the day is still counting, and a day with no data is a gap with No data in the tooltip (WYR-53) ([d45503d](https://github.com/carlonicora/nextjs-jsonapi/commit/d45503d9185ef28f188f9f83e538bec23d237bbc))

## [6.19.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.18.0...v6.19.0) (2026-11-03)

### 🚀 Features

* **form-date-time:** FormDateTime takes an optional reference date, ringed in the calendar, used as the starting month and as an empty field's starting time; with a label it shows a row with that date, and with an action label a button in that row sets the value to it, rounded to the nearest five minutes; it also takes an optional markedDate, underlined in the calendar, for a related day such as a start date ([348b360](https://github.com/carlonicora/nextjs-jsonapi/commit/348b3607a660446bb1680cd00349b56594ca70a6))

## [6.18.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.17.0...v6.18.0) (2026-11-03)

### 🚀 Features

* **editor-sheet:** EditorSheet takes onBeforeSubmit, a check that runs after validation and before saving; returning false keeps the sheet open with the form unchanged and saves nothing, so an editor can ask for confirmation first (WYR-50) ([1354394](https://github.com/carlonicora/nextjs-jsonapi/commit/1354394717b810ac03577b75d6aaf3a91e78bc74))

## [6.17.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.16.0...v6.17.0) (2026-11-03)

### 🚀 Features

* **notification:** PushNotificationProvider takes excludedRoleIds, roles that never register the service worker or subscribe to push, so an app can keep a read-only demo account from installing a worker ([5aac783](https://github.com/carlonicora/nextjs-jsonapi/commit/5aac783ea03ac93b1e63a3a03ef57e497e376e47))

## [6.16.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.15.0...v6.16.0) (2026-11-02)

### 🚀 Features

* **email:** automations and blasts declare a purpose, Service or Marketing; the editors require it, the lists show it as a badge, and an administrator can add a user or waitlist entry to an automation from its Recipients tab through a paged search that flags who cannot be added and why (WYR-45) ([ed52397](https://github.com/carlonicora/nextjs-jsonapi/commit/ed52397971a0f65c286950a35c25174a7affc8bc))

## [6.15.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.14.1...v6.15.0) (2026-11-02)

### 🚀 Features

* **blocknote:** renderBlockNoteMarkdown turns stored BlockNote content into markdown on the server, through BlockNote's own converter; it shares one server editor and the one-at-a-time queue with renderBlockNoteHTML (WYR-38) ([da0190c](https://github.com/carlonicora/nextjs-jsonapi/commit/da0190cb10b7f57b44d43d05911696814226e72f))

## [6.14.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.14.0...v6.14.1) (2026-11-02)

### 🐛 Bug Fixes

* Recent Pages shows the entity's name again for apps whose page titles read "Name · Type · Context | App"; the "[Type] Name | App" titles keep working (WYR-46) ([65d2c5c](https://github.com/carlonicora/nextjs-jsonapi/commit/65d2c5c410e23702912f19fc0e29463cf23913e7))

## [6.14.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.13.1...v6.14.0) (2026-11-02)

### 🚀 Features

* **offline:** an app can keep more than one kind of record on the device (extraRootKinds), each synced, kept and removed on its own, and can run its own step inside every offline write (afterLocalWrite); apps that set neither behave as before ([7c1dc8f](https://github.com/carlonicora/nextjs-jsonapi/commit/7c1dc8f5ed6cc6ce6f8a513183dbc83bf7bf444f))

## [6.13.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.13.0...v6.13.1) (2026-11-02)

### 🐛 Bug Fixes

* **onboarding:** a tour that driver.js ends because every remaining step's target is missing is now torn down, so the help bubble comes back instead of staying hidden with no card on screen ([d09fea3](https://github.com/carlonicora/nextjs-jsonapi/commit/d09fea3d8795e09822fa2cd6caac4bb39687e659))

## [6.13.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.12.2...v6.13.0) (2026-11-02)

### 🚀 Features

* **offline:** an opt-in offline mode: the app's root records are kept on the device, pages are answered from the device copy without a connection, changes made offline are sent on reconnect, and clashes come back for the user to merge ([1c6bf3a](https://github.com/carlonicora/nextjs-jsonapi/commit/1c6bf3a3398523d4b8c108a02792a6d53eaee20d))

### ♻️ Chores

* **deps:** bring pnpm-lock.yaml up to date with package.json, including [@sqlite](https://github.com/sqlite).org/sqlite-wasm ([2006efa](https://github.com/carlonicora/nextjs-jsonapi/commit/2006efa68cd1173c1decae57ddf96f6095436332))

## [6.12.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.12.1...v6.12.2) (2026-11-01)

### 🐛 Bug Fixes

* **containers:** key RoundPageContainer tabs by their section value, so two tabs with the same label no longer collide ([c023634](https://github.com/carlonicora/nextjs-jsonapi/commit/c023634f35f8f383637119a428e53d7cb4582b7f))

## [6.12.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.12.0...v6.12.1) (2026-10-31)

### 🐛 Bug Fixes

* **i18n:** send the page's language to the API, falling back to the app's default locale instead of the browser's language ([dd035f8](https://github.com/carlonicora/nextjs-jsonapi/commit/dd035f8336e8ff65dc88776cb007e288a9c1d333))

## [6.12.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.11.0...v6.12.0) (2026-10-31)

### 🚀 Features

* **editors:** live co-editing on the BlockNote editor, plus upload and read-only switches ([6ecf72c](https://github.com/carlonicora/nextjs-jsonapi/commit/6ecf72cc3d3efa728f73517ddbe64926c367d7ed))

## [6.11.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.10.2...v6.11.0) (2026-10-30)

### 🚀 Features

* **referral:** administrator referrals page, link-visit counting and translated invite dialog ([a5cf51f](https://github.com/carlonicora/nextjs-jsonapi/commit/a5cf51f3724f5e7438571d2544f3a5abf945a95c))

## [6.10.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.10.1...v6.10.2) (2026-10-28)

### 🐛 Bug Fixes

* **core:** relationship meta no longer throws on a model with a getter-only property ([efe8297](https://github.com/carlonicora/nextjs-jsonapi/commit/efe8297ea4032caa766cebdc1423ecf4cc0dbc6d))

## [6.10.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.10.0...v6.10.1) (2026-10-28)

### 🐛 Bug Fixes

* plan change screens say the difference is charged today and show a credit as a credit ([546a719](https://github.com/carlonicora/nextjs-jsonapi/commit/546a719935ee70643feec1af324ceea5ad4ed2f2))

## [6.10.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.9.0...v6.10.0) (2026-10-27)

### 🚀 Features

* **assistant:** a composer notice keeps threads readable and disables suggested questions ([ef662cd](https://github.com/carlonicora/nextjs-jsonapi/commit/ef662cd0abdb34c2ee8a619ff64aed56932121db))

### 🐛 Bug Fixes

* **editors:** the AI editor no longer crashes on load or rebuilds when AI is switched on or off ([28c6f25](https://github.com/carlonicora/nextjs-jsonapi/commit/28c6f25df46c2419580507474b4a740a4b3a93df))

## [6.9.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.8.0...v6.9.0) (2026-10-27)

### 🚀 Features

* **email-blast:** admin pages to write, test and send an email blast, and its unsubscribe page ([461a37f](https://github.com/carlonicora/nextjs-jsonapi/commit/461a37fd03f80f4ea097c2b6052d0fae2e69e790))

## [6.8.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.7.0...v6.8.0) (2026-10-26)

### 🚀 Features

* **company:** read the stored trial end in the subscription status ([cd02463](https://github.com/carlonicora/nextjs-jsonapi/commit/cd02463922e63bc29c8315723f31e3dccffcca4f))

## [6.7.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.6.0...v6.7.0) (2026-10-26)

### 🚀 Features

* **account-deletion:** add the account deletion client, notice, keep page and admin trigger ([a72bb11](https://github.com/carlonicora/nextjs-jsonapi/commit/a72bb110d517f3df1be7edf73f20e52818e4331b))

## [6.6.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.5.0...v6.6.0) (2026-10-26)

### 🚀 Features

* **auth:** read a pending OAuth sign-up for the consent page ([4435a2d](https://github.com/carlonicora/nextjs-jsonapi/commit/4435a2dc10fac86a56a803bed2e6ff8026b9ea09))

## [6.5.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.4.0...v6.5.0) (2026-10-25)

### 🚀 Features

* **billing:** let an app replace the cancel subscription dialog ([60faab6](https://github.com/carlonicora/nextjs-jsonapi/commit/60faab6fd968dfb25cf31babe11b2731e8b5429d))

## [6.4.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.3.0...v6.4.0) (2026-10-25)

### 🚀 Features

* **tokenusage:** export the validated chart palette helpers ([b69a6ee](https://github.com/carlonicora/nextjs-jsonapi/commit/b69a6ee9d26ebe6ee568b6a38b598e9c922311cb))

## [6.3.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.2.0...v6.3.0) (2026-10-25)

### 🚀 Features

* **billing:** credit warning banner and a change-plan deep link ([142765b](https://github.com/carlonicora/nextjs-jsonapi/commit/142765bc80dce2ab6b331234f9c11a6313e272fb))

## [6.2.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.1.0...v6.2.0) (2026-10-25)

### 🚀 Features

* **analytics:** wait for known consent and flag the accept click ([cfbf6cc](https://github.com/carlonicora/nextjs-jsonapi/commit/cfbf6ccea75d248196b15175452a7fae62426c4b))

## [6.1.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v6.0.0...v6.1.0) (2026-10-25)

### 🚀 Features

* **tokenusage:** name every library operation type and explain it in a tooltip ([0c68f43](https://github.com/carlonicora/nextjs-jsonapi/commit/0c68f43b7d4aaede80e56347b8c163b9a927eee6))

## [6.0.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.7.3...v6.0.0) (2026-10-24)

### ⚠ BREAKING CHANGES

* **billing:** StripeSubscriptionService.pauseSubscription and
resumeSubscription are removed, and the subscription's price is read from the
stripePrice relationship (requires nestjs-neo4jsonapi with the renamed
relationship).

Claude-Session: https://claude.ai/code/session_01BCLBwynYqcW9RZoRp5Ycbd

### 🚀 Features

* **billing:** payment-failing badge, stripePrice relationship, pause/resume removed ([3cbf389](https://github.com/carlonicora/nextjs-jsonapi/commit/3cbf38973fd1e2b17d57086098c88780b20a5dcc))

## [5.7.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.7.2...v5.7.3) (2026-10-24)

### 📦 Code Refactoring

* **billing:** remove pause functionality from subscription management ([9aad96b](https://github.com/carlonicora/nextjs-jsonapi/commit/9aad96b6b77c431c86ae9685887540c721388fe4))

## [5.7.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.7.1...v5.7.2) (2026-10-24)

### 🐛 Bug Fixes

* **billing:** English billing and OAuth dates in British order ([9a16d13](https://github.com/carlonicora/nextjs-jsonapi/commit/9a16d1324f336038f679fda73e6efe6d273d79fc))

## [5.7.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.7.0...v5.7.1) (2026-10-24)

### 🐛 Bug Fixes

* **billing:** coupon page tabs stay on the coupon's own route ([82c9b7d](https://github.com/carlonicora/nextjs-jsonapi/commit/82c9b7d1368c4f1f4bd7dd8789487258e6d5c376))

## [5.7.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.6.0...v5.7.0) (2026-10-24)

### 🚀 Features

* **billing:** price formatting available to server pages, coupon admin clean-ups ([ba05a64](https://github.com/carlonicora/nextjs-jsonapi/commit/ba05a64966ae5b9dc774a788c059a7ac244246f7))

## [5.6.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.5.0...v5.6.0) (2026-10-24)

### 🚀 Features

* **billing:** discount codes admin, automatic founding price and confirmed subscription payments ([adbe066](https://github.com/carlonicora/nextjs-jsonapi/commit/adbe066d30711534e1aa120761dec0475821454e))

## [5.5.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.4.0...v5.5.0) (2026-10-23)

### 🚀 Features

* server-rendered rich text, admin breadcrumbs and grouping, blog editor layout ([8340692](https://github.com/carlonicora/nextjs-jsonapi/commit/8340692e3066a9e33d40e71638c86376c6ba7075))

## [5.4.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.3.0...v5.4.0) (2026-10-23)

### 🚀 Features

* **blog:** admin and public blog ([31bfff1](https://github.com/carlonicora/nextjs-jsonapi/commit/31bfff135c17e40b8bd3fa8eebff6469cf1168ab))

## [5.3.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.2.0...v5.3.0) (2026-10-21)

### 🚀 Features

* **email-automation:** admin canvas, step editor, recipients and public unsubscribe page ([607fd5b](https://github.com/carlonicora/nextjs-jsonapi/commit/607fd5b3886153bcedd0dc10b4805b6deda90b6a))

## [5.2.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.1.3...v5.2.0) (2026-10-20)

### 🚀 Features

* **waitlist:** sign-up source capture, admin totals and source column, translatable config ([2155bc2](https://github.com/carlonicora/nextjs-jsonapi/commit/2155bc2f8fc86d04bccd808be3f859046a13711d))

### 🚨 Tests

* **page-tracker:** pin the clock so the sub-page refresh is observable in the same millisecond ([cc3b969](https://github.com/carlonicora/nextjs-jsonapi/commit/cc3b9693354ad0fc85c73e80a2afe03797893c90))

## [5.1.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.1.2...v5.1.3) (2026-10-20)

### 🐛 Bug Fixes

* **data-list:** let a search/filter change supersede an in-flight fetch ([dd7262d](https://github.com/carlonicora/nextjs-jsonapi/commit/dd7262d26ded3b44865ed20c4ea0c0b03b2aeac4))

## [5.1.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.1.1...v5.1.2) (2026-10-19)

### 🐛 Bug Fixes

* **messages:** say user, not employee, in the deleted and inactive errors ([cbc47c0](https://github.com/carlonicora/nextjs-jsonapi/commit/cbc47c048ec250ed5a692d108c5d82812a6c5217))

## [5.1.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.1.0...v5.1.1) (2026-10-19)

### 🐛 Bug Fixes

* **messages:** accept string arrays in mergeMessages and drop an app word ([5f44da3](https://github.com/carlonicora/nextjs-jsonapi/commit/5f44da3b1481d46843f5feadb9941ccd61a459bb))

## [5.1.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.0.3...v5.1.0) (2026-10-19)

### 🚀 Features

* **i18n:** ship the library's messages and a mergeMessages helper ([8abf1ea](https://github.com/carlonicora/nextjs-jsonapi/commit/8abf1eae357107bbfe7f6713d9cf23ab25010309))

## [5.0.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.0.2...v5.0.3) (2026-10-19)

### 📚 Documentation

* **offline.template:** update comments for clarity on template usage and revision tracking ([bcf72b8](https://github.com/carlonicora/nextjs-jsonapi/commit/bcf72b886bcb286f2ff5aea192e30a6f8f180a9e))

## [5.0.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.0.1...v5.0.2) (2026-10-19)

### 📦 Code Refactoring

* **usePushNotifications:** update currentUser type to only include id ([3ce5a41](https://github.com/carlonicora/nextjs-jsonapi/commit/3ce5a41ad9bfbac60a948a7c30d7dad21929e35b))

## [5.0.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v5.0.0...v5.0.1) (2026-10-19)

### 📦 Code Refactoring

* **push-notifications:** change export to named export for usePushNotifications ([82cb9fa](https://github.com/carlonicora/nextjs-jsonapi/commit/82cb9faecb84330b4bbfb5150c414c4e4cd5dfee))

## [5.0.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.2.3...v5.0.0) (2026-10-19)

### ⚠ BREAKING CHANGES

* **pwa:** `serwist` is no longer an option of `createNextConfig`.
`usePushNotifications` requires `{ currentUser, canSubscribe }`. See
docs/migrating-to-5.0.md.

### 🚀 Features

* **pwa:** ship the standard service worker, drop serwist ([936ab06](https://github.com/carlonicora/nextjs-jsonapi/commit/936ab06079da28f513303fd55d8e85bc99566f63))

## [4.2.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.2.2...v4.2.3) (2026-10-19)

### 🐛 Bug Fixes

* **tables:** stop ContentListTable page-index reset render loop ([94132cd](https://github.com/carlonicora/nextjs-jsonapi/commit/94132cdd0182fabb753ac49ea76727a34d739d8d))

## [4.2.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.2.1...v4.2.2) (2026-10-18)

### 🐛 Bug Fixes

* **lists:** re-fetch a list when its hidden route comes back; unstick fetch flags ([e8d1f08](https://github.com/carlonicora/nextjs-jsonapi/commit/e8d1f08b228b1de458688a3a1d5299f091cefd0d))

## [4.2.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.2.0...v4.2.1) (2026-10-18)

### 🚨 Tests

* rename *.test.* to *.spec.* ([1b09fa4](https://github.com/carlonicora/nextjs-jsonapi/commit/1b09fa454e82de60d9d5af7486c605a29de71a17))

## [4.2.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.1.2...v4.2.0) (2026-10-17)

### 🚀 Features

* **i18n:** translatable UI text, active-locale formatting and user language ([d2f81b6](https://github.com/carlonicora/nextjs-jsonapi/commit/d2f81b691042798a0bd14070b7d8d25b4ba74dc2))

## [4.1.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.1.1...v4.1.2) (2026-10-17)

### 🚨 Tests

* vitest reporter that lists tests slower than 1s ([fb4ab6e](https://github.com/carlonicora/nextjs-jsonapi/commit/fb4ab6e89ac62d823273a495aa2efeab159785a5))

## [4.1.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.1.0...v4.1.1) (2026-10-15)

### 🐛 Bug Fixes

* **useIsMobile:** call use() on every render ([80c49cf](https://github.com/carlonicora/nextjs-jsonapi/commit/80c49cf2f94d3bd5f0316ece10528dc7553eae10))

## [4.1.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.8...v4.1.0) (2026-10-15)

### 🚀 Features

* **next-config:** allow images and frames from the api and corpus origins ([eebe493](https://github.com/carlonicora/nextjs-jsonapi/commit/eebe493127a10e260d1c940146a121ba2d91b7db))

## [4.0.8](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.7...v4.0.8) (2026-10-14)

### 🐛 Bug Fixes

* **company:** count trial days in fixed 24h steps ([e4ad9e4](https://github.com/carlonicora/nextjs-jsonapi/commit/e4ad9e437a844d3e0e8863fefde2f9937d744e42))
* **components:** give every cmdk item a unique value ([f5f88ee](https://github.com/carlonicora/nextjs-jsonapi/commit/f5f88ee534122969d4e748be7941776d65dafaaf))

## [4.0.7](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.6...v4.0.7) (2026-10-14)

### 🐛 Bug Fixes

* **navigations:** render RecentPagesNavigator only after mount ([a9c480e](https://github.com/carlonicora/nextjs-jsonapi/commit/a9c480e6bd00f75c0fe83050656ea8e5307f8473))

## [4.0.6](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.5...v4.0.6) (2026-10-14)

### 🐛 Bug Fixes

* **sidebar:** follow the live viewport when given a session ([4093b85](https://github.com/carlonicora/nextjs-jsonapi/commit/4093b85433c05cb6248a11c12a043a4f4e70f8aa))

## [4.0.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.4...v4.0.5) (2026-10-13)

### 🐛 Bug Fixes

* **translateResponse:** read the error detail from JSON:API error documents ([76ac05b](https://github.com/carlonicora/nextjs-jsonapi/commit/76ac05bd89c1c02e967e930d97a71e91af4e8aae))

## [4.0.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.3...v4.0.4) (2026-10-13)

### 📚 Documentation

* **migrating-to-4.0:** add what the wyrdli migration hit ([bcce355](https://github.com/carlonicora/nextjs-jsonapi/commit/bcce355a162eee4fd0243f34c122844149d9d129))

## [4.0.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.2...v4.0.3) (2026-10-13)

### 🐛 Bug Fixes

* require Next 16.4 and React 19.3, emit loading.tsx from the generator ([06b8d7c](https://github.com/carlonicora/nextjs-jsonapi/commit/06b8d7c43c008b6a2d8b8a7e5437b2208ccd16c8))

## [4.0.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.1...v4.0.2) (2026-10-13)

### 🐛 Bug Fixes

* **next-config:** drop turbopackLazyDynamicImports, it breaks client reads in next dev ([639ce08](https://github.com/carlonicora/nextjs-jsonapi/commit/639ce083b8c1e3b198889f367f497aa243690988))

## [4.0.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v4.0.0...v4.0.1) (2026-10-13)

### 📚 Documentation

* update CLAUDE.md with new features and package structure; add migration guide for version 4.0.0 ([bb40c1a](https://github.com/carlonicora/nextjs-jsonapi/commit/bb40c1abdf7a3d942e560113b1fa2c72c0669464))

## [4.0.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.28.2...v4.0.0) (2026-10-13)

### ⚠ BREAKING CHANGES

* configureI18n requires getLocale; cspRemove is removed in
favour of services; SocketProvider, ViewportProvider and SidebarProvider take
a session promise from ServerSession.read().

### 🚀 Features

* session promise providers, per-service CSP and cache-components support ([4154702](https://github.com/carlonicora/nextjs-jsonapi/commit/4154702c3b2d9441bb6ddb921fbaae4b20831aba))

## [3.28.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.28.1...v3.28.2) (2026-10-13)

### 🐛 Bug Fixes

* **subscription:** count trial days by calendar across DST ([d127d07](https://github.com/carlonicora/nextjs-jsonapi/commit/d127d071f49a5e49fe36395a3ac990c73e1ea5cb))

## [3.28.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.28.0...v3.28.1) (2026-10-09)

### 🐛 Bug Fixes

* **testing:** declare JSON:API matchers on Vitest 5's Matchers ([198326f](https://github.com/carlonicora/nextjs-jsonapi/commit/198326fcc71996f8dba0c619558af36986bd1e44))

### ♻️ Chores

* **deps:** fleet dependency sweep 2026-10-09 ([1fbd914](https://github.com/carlonicora/nextjs-jsonapi/commit/1fbd914922ff72b45c35c83f4503cb7d2ca93ee6))

## [3.28.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.27.3...v3.28.0) (2026-10-08)

### 🚀 Features

* **notifications:** archive icon for data export notifications ([556b81b](https://github.com/carlonicora/nextjs-jsonapi/commit/556b81baec6e7c93002ac8962af7773ef09aa28d))

## [3.27.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.27.2...v3.27.3) (2026-10-08)

### 🐛 Bug Fixes

* **DateCell:** format return statement for better readability ([83c0b0b](https://github.com/carlonicora/nextjs-jsonapi/commit/83c0b0b987afd39550bbfc8ad9c6eecc342094b1))

## [3.27.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.27.1...v3.27.2) (2026-10-08)

### 🐛 Bug Fixes

* **i18n:** format displayed dates with the configured locale ([47b8d7b](https://github.com/carlonicora/nextjs-jsonapi/commit/47b8d7ba50ae1c6f9242672fd856c296760471da))

## [3.27.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.27.0...v3.27.1) (2026-10-06)

### 🐛 Bug Fixes

* **dev:** keep tests out of the dev declaration watcher ([7132f63](https://github.com/carlonicora/nextjs-jsonapi/commit/7132f63eee22a9d79c633874549661cd13d27fbd))

## [3.27.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.26.1...v3.27.0) (2026-10-06)

### 🚀 Features

* **mobile:** lighter dev watcher, one-line phone tables, section history ([1cd8337](https://github.com/carlonicora/nextjs-jsonapi/commit/1cd83371b0f56a5207cda7e872d67b0b14c785d1))

## [3.26.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.26.0...v3.26.1) (2026-10-06)

### 💎 Styles

* format mobile changes ([2fd977c](https://github.com/carlonicora/nextjs-jsonapi/commit/2fd977c33b1b816e71f6219835a57d91f827bfb2))

## [3.26.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.25.0...v3.26.0) (2026-10-06)

### 🚀 Features

* **mobile:** make the shared shell, lists and forms usable on phones ([f0cf4e5](https://github.com/carlonicora/nextjs-jsonapi/commit/f0cf4e5233c10b52ee9a4fa70e1a6ab73d8cd860))

## [3.25.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.24.2...v3.25.0) (2026-10-03)

### 🚀 Features

* **analytics:** add the first-party analytics tracker, admin dashboard and server pages ([b6847d6](https://github.com/carlonicora/nextjs-jsonapi/commit/b6847d6a63d84e5169cbf3cd46984945a3aa00cc))

### 📦 Code Refactoring

* **waitlist:** render the admin list through ContentListTable and the data-list retriever ([ade8df3](https://github.com/carlonicora/nextjs-jsonapi/commit/ade8df3553d89e3d92ca1568f9f00075b25ea8ba))

## [3.24.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.24.1...v3.24.2) (2026-10-03)

### 🐛 Bug Fixes

* **request:** report an unreachable API as 503 instead of 500 ([f65e255](https://github.com/carlonicora/nextjs-jsonapi/commit/f65e25553512cd0050ba7df32ccb178d32fc6b86))

## [3.24.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.24.0...v3.24.1) (2026-10-03)

### 🐛 Bug Fixes

* **billing:** handle missing customer in dashboard and export SubscriptionWizard ([798997b](https://github.com/carlonicora/nextjs-jsonapi/commit/798997bde88fb9fd4cbf861d974e71f5895e9b8b))
* **notification:** keep background notification loads out of the global error handler ([f32136c](https://github.com/carlonicora/nextjs-jsonapi/commit/f32136c4d4bb36cbbb2f6798570654220e50f58c))

## [3.24.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.23.0...v3.24.0) (2026-10-02)

### 🚀 Features

* OAuth studio selection, assistant mention links and scoped threads ([824ecd7](https://github.com/carlonicora/nextjs-jsonapi/commit/824ecd7d2607aaf5bac6d183b9c40be06df6b94a))

## [3.23.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.22.0...v3.23.0) (2026-09-27)

### 🚀 Features

* **ai-connection:** carry the venice image fields through the editor ([d94c795](https://github.com/carlonicora/nextjs-jsonapi/commit/d94c79598a33e72ff27cf0ac1aee9bbf15d983d0))

## [3.22.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.21.0...v3.22.0) (2026-09-27)

### 🚀 Features

* **layout:** Header and RoundPageContainer work on pages without a sidebar ([ffe680b](https://github.com/carlonicora/nextjs-jsonapi/commit/ffe680b15ddaed53abb1473cada256f38f2c4267))

## [3.21.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.20.1...v3.21.0) (2026-09-27)

### 🚀 Features

* **table:** expandable detail rows on ContentListTable, soft emerald/purple badges ([fef31ef](https://github.com/carlonicora/nextjs-jsonapi/commit/fef31ef5776246a5541009690d3b57f53154728b))

## [3.20.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.20.0...v3.20.1) (2026-09-22)

### 🐛 Bug Fixes

* **table:** keep function cells mounted across list re-renders ([443c52e](https://github.com/carlonicora/nextjs-jsonapi/commit/443c52e59d36774a116c2e7ed941c8ea468ed19e))

## [3.20.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.19.1...v3.20.0) (2026-09-21)

### 🚀 Features

* **notification:** rebuild the bell popover and the notifications page ([586be63](https://github.com/carlonicora/nextjs-jsonapi/commit/586be63c502e8d74a7b25cb2bcbf94936daa830c))

## [3.19.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.19.0...v3.19.1) (2026-09-18)

### 💎 Styles

* **forms:** collapse the FormRow return onto one line ([b394681](https://github.com/carlonicora/nextjs-jsonapi/commit/b394681c8a9657ba48bb99bfd7b842c77dfeed8e))

## [3.19.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.18.0...v3.19.0) (2026-09-18)

### 🚀 Features

* **forms:** FormRow accepts four columns ([e5a0cc4](https://github.com/carlonicora/nextjs-jsonapi/commit/e5a0cc41d40f37e622d892bbc7ba237dd76732bb))

## [3.18.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.17.0...v3.18.0) (2026-09-17)

### 🚀 Features

* **round-page:** add railHeader slot above the section rail ([4eb0c28](https://github.com/carlonicora/nextjs-jsonapi/commit/4eb0c280085b59f33314be165a3674496428a3d8))

## [3.17.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.16.1...v3.17.0) (2026-09-17)

### 🚀 Features

* **notification:** improve socket notification handling and add tests ([6627635](https://github.com/carlonicora/nextjs-jsonapi/commit/662763554951f814668a6c93c9de1406642df4f6))

## [3.16.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.16.0...v3.16.1) (2026-09-16)

### 🐛 Bug Fixes

* **assistant:** scroll a new reply to its top, not the thread bottom ([b6835fa](https://github.com/carlonicora/nextjs-jsonapi/commit/b6835faad81b003b8b685b19b6f796e4ff1c8ac8))

## [3.16.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.15.2...v3.16.0) (2026-09-16)

### 🚀 Features

* **blocknote:** configurable whole-document AI actions and an external AI handle ([74a967a](https://github.com/carlonicora/nextjs-jsonapi/commit/74a967ab5946033db2ef6e6d41e7ee8eac43179c))

## [3.15.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.15.1...v3.15.2) (2026-09-15)

### 🐛 Bug Fixes

* **core:** stop a list total leaking between entities ([8e3c835](https://github.com/carlonicora/nextjs-jsonapi/commit/8e3c8358f4ab5f9d0910ae552693c29e22b76867))

## [3.15.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.15.0...v3.15.1) (2026-09-15)

### 🐛 Bug Fixes

* **context:** simplify return type of useCurrentUserContextOptional ([6e51b14](https://github.com/carlonicora/nextjs-jsonapi/commit/6e51b14996ecca7dc6f77ac1b7c2ddb7c6d1f02a))

## [3.15.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.14.1...v3.15.0) (2026-09-15)

### 🚀 Features

* **how-to:** host-app hooks for the launcher and list, guides viewed read-only ([bba7b3d](https://github.com/carlonicora/nextjs-jsonapi/commit/bba7b3d496bcc889a0d74a93be44542092bf7675))

## [3.14.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.14.0...v3.14.1) (2026-09-14)

### 🐛 Bug Fixes

* **i18n:** make the feature key contracts load-bearing ([928913c](https://github.com/carlonicora/nextjs-jsonapi/commit/928913c86ede7731b7c32e3af81eaf909fe729f9))

## [3.14.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.13.0...v3.14.0) (2026-09-14)

### 🚀 Features

* **markdown:** render mermaid diagrams ([d417dd2](https://github.com/carlonicora/nextjs-jsonapi/commit/d417dd2c71335759ffd140eae44a3dc3713c864a))

## [3.13.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.12.0...v3.13.0) (2026-09-14)

### 🚀 Features

* **handbook:** handbook feature with contents, page reader and ask sheet ([d9fda46](https://github.com/carlonicora/nextjs-jsonapi/commit/d9fda46fd1a8222ce69bbe622edfa97e06307b4d))

## [3.12.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.11.0...v3.12.0) (2026-09-13)

### 🚀 Features

* **billing:** clone, export and import prices from the prices list ([e408cc6](https://github.com/carlonicora/nextjs-jsonapi/commit/e408cc65450e65fb6dd104fe0473d92f18e2da96))

### ♻️ Chores

* retrigger release ([532afb4](https://github.com/carlonicora/nextjs-jsonapi/commit/532afb4155420d2e92d914d9fd2df7d38d998135))

## [3.11.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.10.0...v3.11.0) (2026-09-13)

### 🚀 Features

* **navigations:** let a section hide the root breadcrumb entry ([56f3260](https://github.com/carlonicora/nextjs-jsonapi/commit/56f326014cc349acb9f364b5fd845c1031001393))

## [3.10.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.9.0...v3.10.0) (2026-09-12)

### 🚀 Features

* **assistant:** approval card renders resolved names; onboarding on driver.js ([fda9c2b](https://github.com/carlonicora/nextjs-jsonapi/commit/fda9c2b6f6577ae61acb9b9867010ac753933f82))

## [3.9.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.8.2...v3.9.0) (2026-09-12)

### 🚀 Features

* **containers:** label action-bar commands and constrain rail content ([8beaf67](https://github.com/carlonicora/nextjs-jsonapi/commit/8beaf67b1bfa159cf551819a4c47fd46f16e8cac))

### 🐛 Bug Fixes

* **command:** keep a command dialog one surface in dark mode ([5f29746](https://github.com/carlonicora/nextjs-jsonapi/commit/5f29746995770caf563edbf79c2d786a213b21b0))

### 💎 Styles

* **containers:** render rail tabs as a list, not buttons ([9ece26c](https://github.com/carlonicora/nextjs-jsonapi/commit/9ece26c71cc1f3e99263d407a4b965593be22352))

## [3.8.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.8.1...v3.8.2) (2026-09-10)

### 🐛 Bug Fixes

* **CurrentUserProvider:** hydrate the user from the token cookie when localStorage is empty ([a89c02b](https://github.com/carlonicora/nextjs-jsonapi/commit/a89c02b37c72783c4235ea32a5b9c3dd8d277209))

## [3.8.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.8.0...v3.8.1) (2026-09-10)

### 🐛 Bug Fixes

* **usePushNotifications:** register the push-only sw-dev.js outside production ([157bfe7](https://github.com/carlonicora/nextjs-jsonapi/commit/157bfe74406a56351a84edc9c4b1747450f5e0f0))

## [3.8.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.7.0...v3.8.0) (2026-09-09)

### 🚀 Features

* **ContentListTable:** let a caller suppress the pagination footer ([e908798](https://github.com/carlonicora/nextjs-jsonapi/commit/e9087988b1c899124d675263b0603dcbc4bc6ab8))

## [3.7.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.6.0...v3.7.0) (2026-09-09)

### 🚀 Features

* **ContentListTable:** let a caller pick the title size independently of fullWidth ([9b16563](https://github.com/carlonicora/nextjs-jsonapi/commit/9b1656318251fa722e7f506e593b92b32dbd6bbd))

## [3.6.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.10...v3.6.0) (2026-09-08)

### 🚀 Features

* **generate-web-module:** ignore empty BlockNote editors in the dirty check ([52ac600](https://github.com/carlonicora/nextjs-jsonapi/commit/52ac600587f72ec33c0b0d15c48a21e430252cf5))

## [3.5.10](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.9...v3.5.10) (2026-09-07)

### 🐛 Bug Fixes

* **registry:** replace the stored class when a module re-registers ([c4f22a8](https://github.com/carlonicora/nextjs-jsonapi/commit/c4f22a8fcbcac373cd6f5e56f6331d03e3798fd7))

## [3.5.9](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.8...v3.5.9) (2026-09-04)

### 🐛 Bug Fixes

* **forms:** render EditorSheet's default trigger instead of nesting it ([fd0a386](https://github.com/carlonicora/nextjs-jsonapi/commit/fd0a386ccd893958d32e9047e029027d336a08fb))

## [3.5.8](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.7...v3.5.8) (2026-09-02)

### 🐛 Bug Fixes

* **forms:** export MultiFileUploader by name and make uploader/editor sheet phone-friendly ([28e802f](https://github.com/carlonicora/nextjs-jsonapi/commit/28e802f9a6fcb5c2626140a25e4bfb908d5d793e))

## [3.5.7](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.6...v3.5.7) (2026-08-31)

### 🐛 Bug Fixes

* **forms:** apply the disabled prop in EntityMultiSelector ([07ca03e](https://github.com/carlonicora/nextjs-jsonapi/commit/07ca03e5af9041c340569e60f52283a424436435))

### ♻️ Chores

* drop unused bindings flagged by no-unused-vars ([0d5c91f](https://github.com/carlonicora/nextjs-jsonapi/commit/0d5c91f5b531134d811d0529bfd86b922f5f0acb))

## [3.5.6](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.5...v3.5.6) (2026-08-31)

### ♻️ Chores

* **deps:** remove the TypeScript 6 deprecation hatch ([de3f6d0](https://github.com/carlonicora/nextjs-jsonapi/commit/de3f6d062f2f2d50a60a27cbdccf4fe6ae738d2a))

## [3.5.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.4...v3.5.5) (2026-08-31)

### ♻️ Chores

* **deps:** move to TypeScript 6 ([8d9b7c2](https://github.com/carlonicora/nextjs-jsonapi/commit/8d9b7c27763b64d6ea6e2733dfcba8b8fdad34aa))

## [3.5.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.3...v3.5.4) (2026-08-27)

### ♻️ Chores

* **deps:** bump @types/node to ^26.4.0 ([f338326](https://github.com/carlonicora/nextjs-jsonapi/commit/f3383266b6be89312ab312845ea873829d5bb533))

## [3.5.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.2...v3.5.3) (2026-08-26)

### 🐛 Bug Fixes

* **slider:** use data-[orientation=*] selectors ([ef38cc4](https://github.com/carlonicora/nextjs-jsonapi/commit/ef38cc4bb579511b1d7c927fb9b33662d99b399d))

## [3.5.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.1...v3.5.2) (2026-08-25)

### 🐛 Bug Fixes

* change default scroll behavior to "fixed" in RoundPageContainer ([e8a4703](https://github.com/carlonicora/nextjs-jsonapi/commit/e8a4703ac4c38970f2245ccd07cc5c13c36e08a2))

## [3.5.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.5.0...v3.5.1) (2026-08-25)

### ♻️ Chores

* update next.js to version 16.3.3 ([21e2d1e](https://github.com/carlonicora/nextjs-jsonapi/commit/21e2d1ef5eb788f83a5b767b643e814b9b746429))

## [3.5.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.4.2...v3.5.0) (2026-08-25)

### 🚀 Features

* add scroll mode support to RoundPageContainer and enhance MobileNavigationBar for in-flow placement ([637e2c1](https://github.com/carlonicora/nextjs-jsonapi/commit/637e2c11d169e0371940555973f130e448b24f05))

## [3.4.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.4.1...v3.4.2) (2026-08-25)

### ♻️ Chores

* **ci:** pin semantic-release to 25.0.8 ([42720ab](https://github.com/carlonicora/nextjs-jsonapi/commit/42720abcc7de951a20f3392d7e2f816ab7dadb94))

## [3.4.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.4.0...v3.4.1) (2026-08-25)

### 🐛 Bug Fixes

* **release:** restore the pinned conventional-changelog preset ([16f0523](https://github.com/carlonicora/nextjs-jsonapi/commit/16f0523f397ce2bda8e8fee2d9298ef0ba6b5b90))

### ♻️ Chores

* **deps:** dependency sweep 2026-08-25 ([db07486](https://github.com/carlonicora/nextjs-jsonapi/commit/db07486e459deae940cec927afaaa16cd8c5ec5a))

## [3.4.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.9...v3.4.0) (2026-08-25)

### 🚀 Features

* add RTL support across all components ([b0dd949](https://github.com/carlonicora/nextjs-jsonapi/commit/b0dd94990f04d1a52e85bf49ef41e20205dcc51e))

## [3.3.9](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.8...v3.3.9) (2026-08-24)

### ♻️ Chores

* **eslint:** declare vitest globals instead of jest ([f3f0475](https://github.com/carlonicora/nextjs-jsonapi/commit/f3f0475c9bfa747a29e1a6e39c41057cf92992e0))

## [3.3.8](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.7...v3.3.8) (2026-08-22)

### 🐛 Bug Fixes

* **release:** update action versions for improved stability ([6ac444f](https://github.com/carlonicora/nextjs-jsonapi/commit/6ac444f39e68580fbe6a7e04775d5099a23d0050))

## [3.3.7](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.6...v3.3.7) (2026-08-22)

### 🐛 Bug Fixes

* **DateRangeSelector:** improve formatting of test expectations for clarity ([a6ef96a](https://github.com/carlonicora/nextjs-jsonapi/commit/a6ef96a64bf89e7f80747df0761cb2a28b741ffe))

## [3.3.6](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.5...v3.3.6) (2026-08-22)

### 🐛 Bug Fixes

* **DateRangeSelector:** let a click start a new range instead of moving the end ([b44d8a7](https://github.com/carlonicora/nextjs-jsonapi/commit/b44d8a718c651b6d9f533611e59e7b5f7a7e2474))

## [3.3.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.4...v3.3.5) (2026-08-21)

### 🐛 Bug Fixes

* **DatePickerPopover:** render the child as the trigger instead of wrapping it ([dff550a](https://github.com/carlonicora/nextjs-jsonapi/commit/dff550a6f6fda3021f4464d9744484e50f7b38d9))

## [3.3.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.3...v3.3.4) (2026-08-19)

### 🐛 Bug Fixes

* **auth:** clear the persisted current user on logout ([6f19cac](https://github.com/carlonicora/nextjs-jsonapi/commit/6f19caccb4eef859fac383c740d93b5b28b9a2fe))

## [3.3.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.2...v3.3.3) (2026-08-19)

### 📦 Code Refactoring

* **company:** simplify canAccessFeatures condition ([f634122](https://github.com/carlonicora/nextjs-jsonapi/commit/f63412204eccc39fd14f89d95adf36f813c98fd8))

## [3.3.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.1...v3.3.2) (2026-08-19)

### 📦 Code Refactoring

* **core:** add an ENV gateway for every NEXT_PUBLIC read ([8644f0e](https://github.com/carlonicora/nextjs-jsonapi/commit/8644f0e2e883f8ea577115e8f9a74b27a7cad24c))

## [3.3.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.3.0...v3.3.1) (2026-08-18)

### 🛠 Build System

* **release:** pin the changelog preset to the writer-8 line ([0eba59c](https://github.com/carlonicora/nextjs-jsonapi/commit/0eba59cc244cc4e319958c4b47e4b3ae71f80cbe))

## [3.3.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.2.0...v3.3.0) (2026-08-17)

## [3.2.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.1.1...v3.2.0) (2026-08-17)

## [3.1.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.1.0...v3.1.1) (2026-08-16)

## [3.1.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.0.1...v3.1.0) (2026-08-16)

## [3.0.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v3.0.0...v3.0.1) (2026-08-15)

## [3.0.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.5.0...v3.0.0) (2026-08-15)

## [2.5.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.4.0...v2.5.0) (2026-08-15)

## [2.4.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.3.0...v2.4.0) (2026-08-15)

## [2.3.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.2.3...v2.3.0) (2026-08-14)

## [2.2.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.2.2...v2.2.3) (2026-08-14)

## [2.2.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.2.1...v2.2.2) (2026-08-14)

## [2.2.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.2.0...v2.2.1) (2026-08-13)

## [2.2.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.1.3...v2.2.0) (2026-08-13)

## [2.1.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.1.2...v2.1.3) (2026-08-13)

## [2.1.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.1.1...v2.1.2) (2026-08-13)

## [2.1.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.1.0...v2.1.1) (2026-08-11)

## [2.1.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.0.3...v2.1.0) (2026-08-10)

## [2.0.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.0.2...v2.0.3) (2026-08-10)

## [2.0.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.0.1...v2.0.2) (2026-08-09)

## [2.0.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v2.0.0...v2.0.1) (2026-08-09)

## [2.0.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.143.1...v2.0.0) (2026-08-09)

## [1.143.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.143.0...v1.143.1) (2026-08-09)

## [1.143.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.142.0...v1.143.0) (2026-08-07)

## [1.142.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.141.3...v1.142.0) (2026-08-07)

## [1.141.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.141.2...v1.141.3) (2026-08-07)

## [1.141.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.141.1...v1.141.2) (2026-08-03)

## [1.141.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.141.0...v1.141.1) (2026-08-03)

### 🐛 Bug Fixes

* **components:** resolve EditorSheet trigger nativeButton per render target ([bd7fd2a](https://github.com/carlonicora/nextjs-jsonapi/commit/bd7fd2a076f65d62c1e8572fd271fb97fbd1724b))

## [1.141.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.140.2...v1.141.0) (2026-07-29)

### 🚀 Features

* **FileUploader:** opt-in onFilesRejected callback for rejection reporting ([17fcf16](https://github.com/carlonicora/nextjs-jsonapi/commit/17fcf16df10e5e134009891e9cd3a69797a77f65))

## [1.140.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.140.1...v1.140.2) (2026-07-29)

### 🐛 Bug Fixes

* **forms:** localise the DateRangeSelector trigger label ([2d1811d](https://github.com/carlonicora/nextjs-jsonapi/commit/2d1811dbf3f370a3a44fbf00e95721c94ef54947))

## [1.140.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.140.0...v1.140.1) (2026-07-29)

### 🐛 Bug Fixes

* **a11y:** restore the main landmark and make table search keyboard-reachable ([937ea27](https://github.com/carlonicora/nextjs-jsonapi/commit/937ea2748c33cb6524de71242274b193d84b5ac1))

## [1.140.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.139.4...v1.140.0) (2026-07-28)

### 🚀 Features

* **typography:** level-dependent SectionHeader sizes ([1ccc3dc](https://github.com/carlonicora/nextjs-jsonapi/commit/1ccc3dc7e564b397ea619dc7b71f50c35b1362d3))

## [1.139.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.139.3...v1.139.4) (2026-07-27)

### 🐛 Bug Fixes

* **components:** declare non-native button on EditorSheet trigger ([47d4aad](https://github.com/carlonicora/nextjs-jsonapi/commit/47d4aad9a1995fed6f1a8d0893d1c34598f6f2ee))

## [1.139.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.139.2...v1.139.3) (2026-07-27)

### 🐛 Bug Fixes

* **navigations:** keep RecentPagesNavigator labelled in the mobile sheet ([5273499](https://github.com/carlonicora/nextjs-jsonapi/commit/527349968d6305a35586a2cd95938db43f39756d))

## [1.139.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.139.1...v1.139.2) (2026-07-27)

### 🐛 Bug Fixes

* **oauth:** make scope optional in the consent flow per RFC 6749 §3.3 ([7e5be8d](https://github.com/carlonicora/nextjs-jsonapi/commit/7e5be8d54b8ff508c9c47106f889fbf10f792569))

## [1.139.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.139.0...v1.139.1) (2026-07-25)

### 🐛 Bug Fixes

* **EntityMultiSelector:** send the search term to the API ([c0514d6](https://github.com/carlonicora/nextjs-jsonapi/commit/c0514d6d8b7a9c2a2a1dfa602412a06429b5be3f))

## [1.139.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.138.1...v1.139.0) (2026-07-24)

### 🚀 Features

* **useDataListRetriever:** expose full response meta beyond total ([976eb1f](https://github.com/carlonicora/nextjs-jsonapi/commit/976eb1fdb578cac687619982c652412167cf434c))

## [1.138.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.138.0...v1.138.1) (2026-07-23)

### 🐛 Bug Fixes

* **ui:** route Progress className to the track, not the root ([c6ccbc0](https://github.com/carlonicora/nextjs-jsonapi/commit/c6ccbc0f4e1cf4afe1ff2cb59528b9f4276b9e72))

## [1.138.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.137.5...v1.138.0) (2026-07-21)

### 🚀 Features

* **table:** show loading spinner on pagination prev/next ([da9ec15](https://github.com/carlonicora/nextjs-jsonapi/commit/da9ec15cf079bcd6562ebf6df6fd4abdc143e8ef))

### 🐛 Bug Fixes

* **FormPlaceAutocomplete:** revalidate on setValue so required errors clear ([2658e66](https://github.com/carlonicora/nextjs-jsonapi/commit/2658e66d112f290477ab85db4f1a199554fbbba0))

## [1.137.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.137.4...v1.137.5) (2026-07-20)

### 🐛 Bug Fixes

* **RoundPageContainer, MobileNavigationBar:** remove bottom safe-area padding to eliminate dead space in layout ([5377359](https://github.com/carlonicora/nextjs-jsonapi/commit/537735969404dd55738445ce4c23278788385ae5))

## [1.137.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.137.3...v1.137.4) (2026-07-20)

### 🐛 Bug Fixes

* **RoundPageContainer:** adjust padding to resolve dead space in rounded box layout ([a50546e](https://github.com/carlonicora/nextjs-jsonapi/commit/a50546e37b5c4d1955c8bb1409579a0d628d5af8))

## [1.137.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.137.2...v1.137.3) (2026-07-20)

### 🐛 Bug Fixes

* **MobileNavigationBar:** hold the bottom safe-area inset on the shell, not the bar ([dcef719](https://github.com/carlonicora/nextjs-jsonapi/commit/dcef71998569972742115675a5d763cb183afb8b))

## [1.137.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.137.1...v1.137.2) (2026-07-20)

### 🐛 Bug Fixes

* **MobileNavigationBar:** hold the bottom safe-area inset on the shell, not the bar ([c53bcf4](https://github.com/carlonicora/nextjs-jsonapi/commit/c53bcf40e24c005efc0b778799e2d0c5aa2e7dfb))

## [1.137.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.137.0...v1.137.1) (2026-07-20)

### 🐛 Bug Fixes

* **RoundPageContainer:** size the page column with svh, not dvh ([4a7f896](https://github.com/carlonicora/nextjs-jsonapi/commit/4a7f89622dc56f18a206271b7e282e2f82a2bae0))

## [1.137.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.136.0...v1.137.0) (2026-07-20)

### 🚀 Features

* **components:** safe-area header height and dvh viewport units for PWA shell ([e87b323](https://github.com/carlonicora/nextjs-jsonapi/commit/e87b323ff23175b8d4d1387c283eea0a15fc4724))

## [1.136.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.135.1...v1.136.0) (2026-07-20)

### 🚀 Features

* **RoundPageContainer:** add testId, details title/icon and open-by-default ([5aed300](https://github.com/carlonicora/nextjs-jsonapi/commit/5aed30063ded5f13b72fe50febfa37108c80fe85))

## [1.135.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.135.0...v1.135.1) (2026-07-20)

### 🐛 Bug Fixes

* **ui:** restore pointer cursor on interactive elements ([ea87857](https://github.com/carlonicora/nextjs-jsonapi/commit/ea87857bdf5a9ffba8a554b8ea0a7424dcf85d98))

## [1.135.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.134.0...v1.135.0) (2026-07-20)

### 🚀 Features

* **navigation:** add a mobile bottom navigation bar ([84dbb50](https://github.com/carlonicora/nextjs-jsonapi/commit/84dbb50325d51f6a2a8e7aac70e93e08de32acee))

### 💎 Styles

* **navigation:** match the mobile bottom bar background to the header ([edea4f3](https://github.com/carlonicora/nextjs-jsonapi/commit/edea4f337a48b527dc7263d9a776c5fefcd0321f))

## [1.134.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.133.0...v1.134.0) (2026-07-20)

### 🚀 Features

* **header:** add optional mobile logo slot ([38f28ad](https://github.com/carlonicora/nextjs-jsonapi/commit/38f28ad7e5d1857583cc9d359761cbe9f5238680))
* **header:** let the app choose which widgets survive on mobile ([c8b1e95](https://github.com/carlonicora/nextjs-jsonapi/commit/c8b1e95febca2524f7e52c9ccfbf49936c7ddae9))
* **viewport:** add viewport context management with lazy creation ([ab9a790](https://github.com/carlonicora/nextjs-jsonapi/commit/ab9a79017f44d5db1483b49e864999d67425ff4c))
* **viewport:** seed isMobile from the server to remove the layout flash ([d4f2243](https://github.com/carlonicora/nextjs-jsonapi/commit/d4f2243edc3be332e2e1bda24717ec1e10b1302b))

## [1.133.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.132.0...v1.133.0) (2026-07-20)

### 🚀 Features

* **tables:** add groupLabel, groupOrder and hideHeader to ContentListTable ([87cc1e2](https://github.com/carlonicora/nextjs-jsonapi/commit/87cc1e23f192027deb428816773c579c8a0e52d4))

## [1.132.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.131.2...v1.132.0) (2026-07-20)

### 🚀 Features

* **navigation:** allow applications to override the breadcrumb root label ([169345a](https://github.com/carlonicora/nextjs-jsonapi/commit/169345a2d9b2cf337691a03f79222832369a7ed3))
* **utils:** export Italian tax-code validators and add allowPartitaIva option ([5987c03](https://github.com/carlonicora/nextjs-jsonapi/commit/5987c035270d48c455dfc9f23978c6b3cca52de9))

### 🐛 Bug Fixes

* **components:** show the selected label instead of the raw value in selects ([007fb50](https://github.com/carlonicora/nextjs-jsonapi/commit/007fb50f432ef38208633396c2ad0de2d7534047))
* **forms:** re-seed EditorSheet from current props when reopening an edit form ([8c5dafa](https://github.com/carlonicora/nextjs-jsonapi/commit/8c5dafad53e190703236d4f9d42c8a20de575a3f))

### 💎 Styles

* **ui:** stop underlining links ([c0757d8](https://github.com/carlonicora/nextjs-jsonapi/commit/c0757d81d264c20014258f53cbbcf12a55709591))

## [1.131.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.131.1...v1.131.2) (2026-07-16)

### 🐛 Bug Fixes

* **CurrentUserContext:** optimize user rehydration and token handling; improve tests for token updates ([36195ce](https://github.com/carlonicora/nextjs-jsonapi/commit/36195ce9cfd9e747c7941f107a75aeee2f75e204))

## [1.131.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.131.0...v1.131.1) (2026-07-15)

### 🐛 Bug Fixes

* **sheet:** render the backdrop for nested sheets so outside-click closes them ([287fb28](https://github.com/carlonicora/nextjs-jsonapi/commit/287fb28fef301fdc66236ac08aff3b021416075c))
* **useEditorDialog:** close only the topmost editor on Escape ([c284e5d](https://github.com/carlonicora/nextjs-jsonapi/commit/c284e5ded45e491609fbf0ce13df5ae810bb5783))

## [1.131.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.130.0...v1.131.0) (2026-07-15)

### 🚀 Features

* optional actionBar slot on SharedContext rendered as a full-width row under the RoundPageContainer title ([1fc4f28](https://github.com/carlonicora/nextjs-jsonapi/commit/1fc4f283000e925a6bc9fc9553f70fbfab866edf))

## [1.130.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.129.1...v1.130.0) (2026-07-14)

### 🚀 Features

* **typography:** 17-role text system — primitives, tokens-ready recipes, soft badges ([4128cb7](https://github.com/carlonicora/nextjs-jsonapi/commit/4128cb78f28934d8b46c835339f1f256232b2308))

## [1.129.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.129.0...v1.129.1) (2026-07-14)

### 🐛 Bug Fixes

* **useEditorDialog:** notify parent only on open change, not callback identity ([7c726b6](https://github.com/carlonicora/nextjs-jsonapi/commit/7c726b6cf9d1af48068df6d5da6c8b0a7822ac47))

## [1.129.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.128.0...v1.129.0) (2026-07-14)

### 🚀 Features

* **tables:** add titleActions slot to ContentListTable title row ([7ccb844](https://github.com/carlonicora/nextjs-jsonapi/commit/7ccb844fc4e5923938ef2508a0cc372c8958a2fb))

### 🐛 Bug Fixes

* **build:** stop dev/build tsup race on shared dist (ENOENT unlink) ([8a1b541](https://github.com/carlonicora/nextjs-jsonapi/commit/8a1b541a11d8c11138b8857d4e0b32b520c5e30a)), closes [#build](https://github.com/carlonicora/nextjs-jsonapi/issues/build) [#dev](https://github.com/carlonicora/nextjs-jsonapi/issues/dev)
* forward per-call token on GET/PUT/PATCH/DELETE in callApi ([f2411c0](https://github.com/carlonicora/nextjs-jsonapi/commit/f2411c0c5f9c41553f9033fb6d6e3e7e47eb5357))

## [1.128.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.127.0...v1.128.0) (2026-07-14)

### 🚀 Features

* **ContentListTable:** add onRowClick prop and translated empty-state default ([eed1aba](https://github.com/carlonicora/nextjs-jsonapi/commit/eed1abafcabb2e608becdf5389c4d475d701932a))

## [1.127.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.126.0...v1.127.0) (2026-07-14)

### 🚀 Features

* **components:** enhance RoundPageContainer with onSectionChange callback and improve layout handling ([d99403b](https://github.com/carlonicora/nextjs-jsonapi/commit/d99403b97d9e67e0581b40e1ee17d3d5ed0e9121))

## [1.126.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.125.1...v1.126.0) (2026-07-13)

### 🚀 Features

* **components:** add HoverCard cursor anchor + SharedContext titleActions slot ([54b47fe](https://github.com/carlonicora/nextjs-jsonapi/commit/54b47fef5610f5e0d27969728dca39ed0132ad7a))

## [1.125.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.125.0...v1.125.1) (2026-07-10)

### 🐛 Bug Fixes

* **useEditorDialog:** notify parent only on open change, not callback identity ([f936991](https://github.com/carlonicora/nextjs-jsonapi/commit/f936991b53e80c485eeb007edd9041f6e256d751))

## [1.125.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.124.3...v1.125.0) (2026-07-09)

### 🚀 Features

* **components:** add reusable entity hero component set ([75e7d7b](https://github.com/carlonicora/nextjs-jsonapi/commit/75e7d7b48527445c5ed52cc91739bb910bcb234a))

## [1.124.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.124.2...v1.124.3) (2026-07-08)

### 🐛 Bug Fixes

* **useEditorDialog:** notify parent only on open change, not callback identity ([f09f542](https://github.com/carlonicora/nextjs-jsonapi/commit/f09f5427b6d0865672f52b89487f6fabb7148b33))

### ♻️ Chores

* **release:** update to version 1.124.2; enhance EditorSheet and add EntitySelector component ([2dfdb92](https://github.com/carlonicora/nextjs-jsonapi/commit/2dfdb928804bce5d8e0ae063fb1eaa453369be6e))

## [1.124.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.124.1...v1.124.2) (2026-07-08)

### 🐛 Bug Fixes

* **editor:** call propagateChanges on create, not only edit ([c0b04f1](https://github.com/carlonicora/nextjs-jsonapi/commit/c0b04f13de0e4e660aa28d30795ea8797753c962))
* **useEditorDialog:** notify parent only on open change, not callback identity ([6b73181](https://github.com/carlonicora/nextjs-jsonapi/commit/6b73181788744723318bc0b93c6384b4e3ecacb3))

## [1.124.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.124.0...v1.124.1) (2026-07-07)

### 🐛 Bug Fixes

* **RoundPageContainer:** streamline details rendering logic for mobile and desktop ([1964264](https://github.com/carlonicora/nextjs-jsonapi/commit/19642641629aeaf4fafe3764e9932f082523544b))

## [1.124.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.123.2...v1.124.0) (2026-07-07)

### 🚀 Features

* **forms:** add EntitySelector single-select and extend EntityMultiSelector ([35e3f4c](https://github.com/carlonicora/nextjs-jsonapi/commit/35e3f4c9fd27b99cb53d797a6a2afc98a36c4a22))
* **forms:** implement FormBody, FormSection, FormRow, and FormCol components ([591d71b](https://github.com/carlonicora/nextjs-jsonapi/commit/591d71bea0b6dba1676c6276bb5285bbe4705245))

### 🐛 Bug Fixes

* **dialog:** prevent maximum update depth exceeded by managing open state sync ([7a69284](https://github.com/carlonicora/nextjs-jsonapi/commit/7a692844da6d468ad5df241e36cb6f6a3c755c7a))
* **dialog:** prevent maximum update depth exceeded by managing open state sync ([fa3efce](https://github.com/carlonicora/nextjs-jsonapi/commit/fa3efce5c4a455b9a88b28865c2b0bb8eede8765))

## [1.123.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.123.1...v1.123.2) (2026-07-07)

### 🚨 Tests

* add data-testid attributes for search trigger and input in ContentTableSearch ([b158551](https://github.com/carlonicora/nextjs-jsonapi/commit/b1585518748450d2769ffdf025b7f340a280527a))

## [1.123.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.123.0...v1.123.1) (2026-07-07)

### 🐛 Bug Fixes

* update details display in RoundPageContainer and modify button variant in RoundPageContainerTitle ([4ac7bad](https://github.com/carlonicora/nextjs-jsonapi/commit/4ac7bad0c7e746e6ca64d5ed7c52ac3094170b2a))

## [1.123.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.122.0...v1.123.0) (2026-07-03)

### 🚀 Features

* implement context for active tab value and enhance TabsContent for lazy-mounting ([b591438](https://github.com/carlonicora/nextjs-jsonapi/commit/b5914382295f25284db2c0db8926d0662e0d525c))

## [1.122.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.121.0...v1.122.0) (2026-07-03)

### 🚀 Features

* add optional actions header slot to EditorSheet; fix FormSelect uncontrolled-to-controlled warning ([dd6fc20](https://github.com/carlonicora/nextjs-jsonapi/commit/dd6fc2073f3073dc7f48ad5d89ab7d9dac6a4e46))

## [1.121.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.120.0...v1.121.0) (2026-07-02)

### 🚀 Features

* attach raw error body in AbstractService throw branches ([9d0f38e](https://github.com/carlonicora/nextjs-jsonapi/commit/9d0f38e9ba0867895592dcd3affc75f21e458bd7))

## [1.120.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.119.0...v1.120.0) (2026-07-02)

### 🚀 Features

* add raw API response data to error handling in ClientAbstractService and translateResponse ([386db1f](https://github.com/carlonicora/nextjs-jsonapi/commit/386db1f32fab115812e40b4f288113f736980e99))

## [1.119.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.118.0...v1.119.0) (2026-07-01)

### 🚀 Features

* optional per-call baseUrl override on callApi/getRawData for multi-service routing ([f66a9c2](https://github.com/carlonicora/nextjs-jsonapi/commit/f66a9c299967b57ae5b071e20ca86e700e9c773d))

## [1.118.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.117.1...v1.118.0) (2026-06-30)

### 🚀 Features

* **containers:** RoundPageContainer rail layout + fix EditorSheet nested button ([01d1b6a](https://github.com/carlonicora/nextjs-jsonapi/commit/01d1b6ad015dae9bce9cc45c0df3984239b5b553))

## [1.117.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.117.0...v1.117.1) (2026-06-29)

### 🐛 Bug Fixes

* **EditorSheet:** render custom trigger via render prop to avoid nested <button> ([2b26c60](https://github.com/carlonicora/nextjs-jsonapi/commit/2b26c606b5a91c0d39f388fa1c2129e34d54807a))
* **socket,editor:** notification rehydrate shape + EditorSheet/Breadcrumb ([50b560e](https://github.com/carlonicora/nextjs-jsonapi/commit/50b560e3b6fb06fa5ff3a56c02926725fd50aa78))

## [1.117.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.116.0...v1.117.0) (2026-06-29)

### 🚀 Features

* **badge:** add new color variants and BadgeProps type definition ([985ef8d](https://github.com/carlonicora/nextjs-jsonapi/commit/985ef8d26ac854acbac4a10a87337722ee704930))
* **forms:** make Form* components a superset of an app's fork ([d93fc91](https://github.com/carlonicora/nextjs-jsonapi/commit/d93fc91e50d3d8c678ca322d291d5a1addaa87b6))

## [1.116.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.115.0...v1.116.0) (2026-06-26)

### 🚀 Features

* **notification:** generic polymorphic actor + subject relationships ([c4608a3](https://github.com/carlonicora/nextjs-jsonapi/commit/c4608a3d71f17b9aef92fc5f4932d98044979e06))

## [1.115.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.114.0...v1.115.0) (2026-06-24)

### 🚀 Features

* add optional suppressGlobalError to AbstractService request methods ([c306b29](https://github.com/carlonicora/nextjs-jsonapi/commit/c306b295c61466d44a25415e3a041af27dfd5f83))

## [1.114.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.113.0...v1.114.0) (2026-06-24)

### 🚀 Features

* **operator:** assistant approval-request UI and operator engine toggle ([12bca07](https://github.com/carlonicora/nextjs-jsonapi/commit/12bca07f8357e1d682de74b2c4a71b02b1b9fe65))

## [1.113.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.112.1...v1.113.0) (2026-06-12)

### 🚀 Features

* add ConfirmDialog, EmptyState, and Spinner components with tests ([7da29bb](https://github.com/carlonicora/nextjs-jsonapi/commit/7da29bbdffe50689a999169bb119fe1c45c48f80))

## [1.112.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.112.0...v1.112.1) (2026-06-08)

### 🐛 Bug Fixes

* update selector and content templates for UserSelector-style UI and i18n improvements ([18e2eec](https://github.com/carlonicora/nextjs-jsonapi/commit/18e2eec8629c8a13f5aab08fe1ec1507f9954853))

## [1.112.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.111.2...v1.112.0) (2026-06-06)

### 🚀 Features

* update generator ([85b6012](https://github.com/carlonicora/nextjs-jsonapi/commit/85b60124bfc6c6fdf5c5f485d2f754ca4c017d73))

## [1.111.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.111.1...v1.111.2) (2026-06-06)

### 🐛 Bug Fixes

* **generator:** build generate-web-module bin on install via prepare ([d471ca9](https://github.com/carlonicora/nextjs-jsonapi/commit/d471ca9b3fff2660c1f7173f6f0dcf6d4b27ba9b))

## [1.111.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.111.0...v1.111.1) (2026-06-06)

### 🐛 Bug Fixes

* **notifications:** de-duplicate concurrent loads to one request per page ([23eec2d](https://github.com/carlonicora/nextjs-jsonapi/commit/23eec2df4852bf205dcfbab63be20ea1b05ffe24))

## [1.111.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.110.0...v1.111.0) (2026-06-05)

### 🚀 Features

* **generator:** align web module generator templates with live codebase ([f2d9bbb](https://github.com/carlonicora/nextjs-jsonapi/commit/f2d9bbbf45dbd9924975b8183bf99bdf1b4ac2dc))

## [1.110.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.109.0...v1.110.0) (2026-06-04)

### 🚀 Features

* **help:** drive the help UI from the HowTo API instead of the MDX manifest ([257be55](https://github.com/carlonicora/nextjs-jsonapi/commit/257be55998c82f0ed2a9ab784df098e6c50d1789))

## [1.109.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.108.0...v1.109.0) (2026-05-25)

### 🚀 Features

* **help/assistant:** help "Ask AI" sheet + HowTo help-content integration ([df182db](https://github.com/carlonicora/nextjs-jsonapi/commit/df182db3c2d525243cc7258260f11daeffd95e5a))
* **help:** add help-content frontend feature behind /help and /help/server subpaths ([13faaf5](https://github.com/carlonicora/nextjs-jsonapi/commit/13faaf50af0971d2e3d02b082e78466c2b8488fd))

### 🐛 Bug Fixes

* **help:** render MDX via next-mdx-remote/rsc; use locale-stable date formatter ([e08827b](https://github.com/carlonicora/nextjs-jsonapi/commit/e08827b3c28df5bb9e97dc1e0656c893fd8beacc))

### 💎 Styles

* apply eslint --fix formatting ([a6bea3c](https://github.com/carlonicora/nextjs-jsonapi/commit/a6bea3ccd0d064f9236adf9c9b9c99af93fbebcc))

## [1.108.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.107.1...v1.108.0) (2026-05-24)

### 🚀 Features

* **shadcnui:** pass anchor through Popover/ContextMenu wrappers ([21d90a3](https://github.com/carlonicora/nextjs-jsonapi/commit/21d90a3d30c1ebb3ed6eca2a0a421220f2ba09f3))

## [1.107.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.107.0...v1.107.1) (2026-05-23)

### 📦 Code Refactoring

* **NarrAIMenu:** simplify conditional statement for resetting prompt ([d37519e](https://github.com/carlonicora/nextjs-jsonapi/commit/d37519ef8eaaf87c905d8bcf15fd434f14bc0a48))

## [1.107.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.106.2...v1.107.0) (2026-05-23)

### 🚀 Features

* **blocknote:** stretch prop for bounded-height containers ([07d3209](https://github.com/carlonicora/nextjs-jsonapi/commit/07d32098521e23c4c1bad96e6519222b5097b4b5))
* **editor:** add BlockNote AI generation via aiConfig prop ([f6ffd9b](https://github.com/carlonicora/nextjs-jsonapi/commit/f6ffd9b7e96ebccf73bd8f34be212399a1af5efe))
* **editor:** implement custom AI menu for enhanced writing suggestions ([2d4cca2](https://github.com/carlonicora/nextjs-jsonapi/commit/2d4cca2cc2e8a7f2c038e2ea8429c431e5ca3e21))

### 🐛 Bug Fixes

* **blocknote-ai:** clear stale type-pending across menu sessions + expand selection before invoke ([f11c3da](https://github.com/carlonicora/nextjs-jsonapi/commit/f11c3da0fe428d8bca0308e1ae40c59ed1e274f8))
* **editor:** prevent phantom scrollbar from BlockNote portal element ([be0d132](https://github.com/carlonicora/nextjs-jsonapi/commit/be0d13230b3439ea7cb06b17726bd4c724531f02))
* **mentions:** round-trip mention inline content across BlockNote clipboards ([179f548](https://github.com/carlonicora/nextjs-jsonapi/commit/179f548dbd32f366c4f69ad33282cecb1935bf2c))

### ♻️ Chores

* **release:** 1.107.0 [skip ci] ([d4ba964](https://github.com/carlonicora/nextjs-jsonapi/commit/d4ba964775e089d1f886064c369c08449a71007b))

## [1.107.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.106.2...v1.107.0) (2026-05-23)

### 🚀 Features

* **editor:** add BlockNote AI generation via aiConfig prop ([f6ffd9b](https://github.com/carlonicora/nextjs-jsonapi/commit/f6ffd9b7e96ebccf73bd8f34be212399a1af5efe))

## [1.106.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.106.1...v1.106.2) (2026-05-22)

### ♻️ Chores

* **deps:** update dependencies to latest versions ([c3f9f33](https://github.com/carlonicora/nextjs-jsonapi/commit/c3f9f3357bca452b2aafb67efed0de6350ab1233))

## [1.106.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.106.0...v1.106.1) (2026-05-18)

### 📦 Code Refactoring

* **CurrencyInput:** simplify JSX return statements for cleaner code ([541e0f3](https://github.com/carlonicora/nextjs-jsonapi/commit/541e0f3ac4250879545370d4ecfe13eca322f0a8))

## [1.106.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.105.0...v1.106.0) (2026-05-18)

### 🚀 Features

* **CurrencyInput:** add standalone currency input component ([9799911](https://github.com/carlonicora/nextjs-jsonapi/commit/97999116e528fa4c1c1b16c9c342a314a24255d4))

## [1.105.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.104.2...v1.105.0) (2026-05-18)

### 🚀 Features

* **EditorSheet:** add 2xl size class ([8845db3](https://github.com/carlonicora/nextjs-jsonapi/commit/8845db353f601d2b91ba986eba518dde5b5c22fa))

## [1.104.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.104.1...v1.104.2) (2026-05-17)

### 🐛 Bug Fixes

* **SidebarMenuButton:** pass render prop to TooltipTrigger for improved functionality ([dd7ebaa](https://github.com/carlonicora/nextjs-jsonapi/commit/dd7ebaa96088c9861f892b57b392b380df863778))

## [1.104.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.104.0...v1.104.1) (2026-05-17)

### 🐛 Bug Fixes

* **HowToList:** remove updatedAt field from ContentListTable ([7afb7d2](https://github.com/carlonicora/nextjs-jsonapi/commit/7afb7d2040d39db876105e314565fc4edda0cddd))

## [1.104.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.103.0...v1.104.0) (2026-05-16)

### 🚀 Features

* **date-formatter:** implement formatLocalDate function for local date formatting ([5c3cd5c](https://github.com/carlonicora/nextjs-jsonapi/commit/5c3cd5c0c6c0f5aa8f69b7f9ddaf26c1510ab990))

## [1.103.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.102.0...v1.103.0) (2026-05-16)

### 🚀 Features

* **RoundPageContainer:** add header prop for customizable header content ([11412df](https://github.com/carlonicora/nextjs-jsonapi/commit/11412dfe77883bf665561d19f147ec5202010710))

## [1.102.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.101.4...v1.102.0) (2026-05-16)

### 🚀 Features

* **buttons:** add centerButtons prop to CommonEditorButtons and EditorSheet for flexible layout ([3b93986](https://github.com/carlonicora/nextjs-jsonapi/commit/3b93986a93a788ff90c79268a4a7c0e007fe5bc2))
* **buttons:** add centerButtons prop to CommonEditorButtons and EditorSheet for flexible layout ([e17d756](https://github.com/carlonicora/nextjs-jsonapi/commit/e17d756b5539f64a8dab59f46d34565dd328e4e6))

## [1.101.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.101.3...v1.101.4) (2026-05-14)

### 📦 Code Refactoring

* **ui:** replace arbitrary text-[Npx] sizes with text-xs ([f585064](https://github.com/carlonicora/nextjs-jsonapi/commit/f5850647306324af940342012adbd12b1ce4b2c3))

## [1.101.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.101.2...v1.101.3) (2026-05-13)

### 🐛 Bug Fixes

* **sidebar:** render TooltipTrigger as a component in SidebarMenuButton ([cdb089c](https://github.com/carlonicora/nextjs-jsonapi/commit/cdb089c88c8d19f839c5437f0b1937307b164edb))

## [1.101.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.101.1...v1.101.2) (2026-05-13)

### ♻️ Chores

* **deps:** update next-intl to version 4.12.0 ([30c7bfa](https://github.com/carlonicora/nextjs-jsonapi/commit/30c7bfa5ddd9a6ff165f11bd81157b1702e200db))

## [1.101.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.101.0...v1.101.1) (2026-05-13)

### ♻️ Chores

* **deps:** May 2026 sweep ([41058cd](https://github.com/carlonicora/nextjs-jsonapi/commit/41058cd2302a214bbdc99f82603203d38917be5c))

## [1.101.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.100.2...v1.101.0) (2026-05-12)

### 🚀 Features

* **EditorSheet:** fire onSaved on create as well as edit ([d74da06](https://github.com/carlonicora/nextjs-jsonapi/commit/d74da060e9c3701674e2163613823b9ca432471d))

## [1.100.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.100.1...v1.100.2) (2026-05-11)

### 🐛 Bug Fixes

* align items in the details section of RoundPageContainerTitle component ([bbad2bd](https://github.com/carlonicora/nextjs-jsonapi/commit/bbad2bd07e3b359d1ce135190a0bfc7e40c0c054))

## [1.100.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.100.0...v1.100.1) (2026-05-11)

### 🐛 Bug Fixes

* enhance label width estimation and adjust force simulation parameters in useCustomD3Graph ([643502a](https://github.com/carlonicora/nextjs-jsonapi/commit/643502a006012b30189a88397a10fa4ac6386812))

## [1.100.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.99.0...v1.100.0) (2026-05-11)

### 🚀 Features

* fit layered layout to a target aspect ratio ([bab1bfa](https://github.com/carlonicora/nextjs-jsonapi/commit/bab1bfa33501d6817227f8aa321224b756f89184))

## [1.99.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.98.0...v1.99.0) (2026-05-11)

### 🚀 Features

* add opt-in layered (DAG) layout to useCustomD3Graph ([5c9d4f2](https://github.com/carlonicora/nextjs-jsonapi/commit/5c9d4f2f11ee3c496e76bbc41f7dfffe93bb96f7))

## [1.98.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.97.2...v1.98.0) (2026-05-11)

### 🚀 Features

* add directed option to useCustomD3Graph and enhance node color handling ([79fc1b1](https://github.com/carlonicora/nextjs-jsonapi/commit/79fc1b1f37b0fca856d44f670f3e85c518de6293))
* add directed option to useCustomD3Graph and enhance node color handling ([1b973ed](https://github.com/carlonicora/nextjs-jsonapi/commit/1b973ed6c339246952f2ad548c280ab1eef4ac6f))

### 🐛 Bug Fixes

* enhance FormDate and FormDateTime components with defaultMonth and allowEmpty props ([ecd944d](https://github.com/carlonicora/nextjs-jsonapi/commit/ecd944d53c9fd86f9370c76344868529a6bafd2b))

## [1.97.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.97.1...v1.97.2) (2026-05-10)

### 🐛 Bug Fixes

* simplify sentinel check in BlockNoteEditorMentionSuggestionMenu ([2a51ffe](https://github.com/carlonicora/nextjs-jsonapi/commit/2a51ffe49032b68c265b353d087b49c63941cad9))

## [1.97.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.97.0...v1.97.1) (2026-05-10)

### 🐛 Bug Fixes

* **mentions:** keep suggestion menu open when search has no results ([62d6461](https://github.com/carlonicora/nextjs-jsonapi/commit/62d6461c7d5a952d978b9fc8ad8d4a5079bc1645))

## [1.97.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.96.0...v1.97.0) (2026-05-10)

### 🚀 Features

* add suggestion menu component prop to BlockNoteEditor and related components ([46493ec](https://github.com/carlonicora/nextjs-jsonapi/commit/46493ec94e012f857d25660773521637fedd6a6b))
* **table:** add groupBy prop for row grouping by attribute or relationship ([fcb180b](https://github.com/carlonicora/nextjs-jsonapi/commit/fcb180bbb05e6fe152326d8d629d70fcbac2f92d))

## [1.96.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.95.0...v1.96.0) (2026-05-10)

### 🚀 Features

* **mentions:** add nameResolver and onWarmMentions props for cache-based mention name resolution ([e00136d](https://github.com/carlonicora/nextjs-jsonapi/commit/e00136dd4aaec66b93993e84445424a745d648a8))

## [1.95.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.94.0...v1.95.0) (2026-05-09)

### 🚀 Features

* add mention insert context and functionality to BlockNoteEditorSuggestionMenu ([f3a7f0c](https://github.com/carlonicora/nextjs-jsonapi/commit/f3a7f0c717ea20273acf6af48fc080a59977eef2))

## [1.94.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.93.0...v1.94.0) (2026-05-09)

### 🚀 Features

* **d3-graph:** support per-node image, bold label, and data-id ([f58e4e2](https://github.com/carlonicora/nextjs-jsonapi/commit/f58e4e208027c778161e00975da8b844f593d4be))

## [1.93.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.92.2...v1.93.0) (2026-05-09)

### 🚀 Features

* add suggestion menu component prop to BlockNoteEditor and related components ([39e44bc](https://github.com/carlonicora/nextjs-jsonapi/commit/39e44bcbf4d188647649641c74741208cd112b7f))

## [1.92.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.92.1...v1.92.2) (2026-05-09)

### 💎 Styles

* collapse FormBlockNote isInternalChange condition (lint --fix) ([7f8e6cc](https://github.com/carlonicora/nextjs-jsonapi/commit/7f8e6ccbc55d09009567006ab98869b123bfd888))

## [1.92.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.92.0...v1.92.1) (2026-05-09)

### 🐛 Bug Fixes

* **blocknote:** prevent form-controlled echo from resetting cursor and stripping mentions ([e2a18ad](https://github.com/carlonicora/nextjs-jsonapi/commit/e2a18ad241d1cb6832da08f214f6b25fd3e4f0dd))

## [1.92.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.91.0...v1.92.0) (2026-05-09)

### 🚀 Features

* update mobile view ([5e269cf](https://github.com/carlonicora/nextjs-jsonapi/commit/5e269cfb197c3ec565ac79434bfb5497af82baca))

## [1.91.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.90.0...v1.91.0) (2026-05-08)

### 🚀 Features

* add disableMentions prop to render mentions as simple links without overlays ([57615eb](https://github.com/carlonicora/nextjs-jsonapi/commit/57615ebe9833439de8b6012ce2d96454c2d0ee92))

## [1.90.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.89.1...v1.90.0) (2026-05-08)

### 🚀 Features

* add cellDateTime component for formatted date-time display ([b098f86](https://github.com/carlonicora/nextjs-jsonapi/commit/b098f866fd837187802e9bbe2174db5fd22a9d22))

## [1.89.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.89.0...v1.89.1) (2026-05-07)

### 🐛 Bug Fixes

* reorder imports and remove unused keyboard shortcut constant in Sidebar component ([6692787](https://github.com/carlonicora/nextjs-jsonapi/commit/6692787266e0bd0533cbf81a94bb1e656f99f748))

### 📦 Code Refactoring

* simplify handleClick assignment in createMentionInlineContentSpec for improved readability ([4c6b9cf](https://github.com/carlonicora/nextjs-jsonapi/commit/4c6b9cf334e671c7f37b6901548a1afc4c0b7bf0))
* update mention handling to use MentionResolveFn type for better type safety ([9f9dcef](https://github.com/carlonicora/nextjs-jsonapi/commit/9f9dcef2d83f43bd65663fc7a8def0f6f9481f0c))

## [1.89.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.88.1...v1.89.0) (2026-05-07)

### 🚀 Features

* add mention hover card functionality to BlockNoteEditor ([9b5e443](https://github.com/carlonicora/nextjs-jsonapi/commit/9b5e443bc8df18c00387ec337cea84a803282717))

### 🐛 Bug Fixes

* remove underline from links ([22e2b56](https://github.com/carlonicora/nextjs-jsonapi/commit/22e2b567901ddc180bbadaa23b11762eeae43fdb))

### 📦 Code Refactoring

* optimize usePageUrlGenerator with useCallback for better performance ([5acc324](https://github.com/carlonicora/nextjs-jsonapi/commit/5acc3246e1eba6925ae8e8c3e203398e073e535e))

## [1.88.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.88.0...v1.88.1) (2026-05-07)

### 🐛 Bug Fixes

* sync active tab with section search param on client-side navigation ([99c8f52](https://github.com/carlonicora/nextjs-jsonapi/commit/99c8f52ee5f317e4d5ffd67ec62de8027db0f4af))

## [1.88.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.87.4...v1.88.0) (2026-05-07)

### 🚀 Features

* **RoundPageContainer:** per-tab fillHeight to keep tabs strip sticky ([742e6a3](https://github.com/carlonicora/nextjs-jsonapi/commit/742e6a362d59c8b042fcd4c5eb29e54cc276c537))

## [1.87.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.87.3...v1.87.4) (2026-05-05)

### 📦 Code Refactoring

* **FormBlockNote:** add enableMentions and related props for enhanced functionality ([01f14af](https://github.com/carlonicora/nextjs-jsonapi/commit/01f14af589e835ee64b5dd50896fb217c61cc866))

## [1.87.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.87.2...v1.87.3) (2026-05-05)

### 📦 Code Refactoring

* **FormBlockNote:** add enableMentions and related props for enhanced functionality ([acb39af](https://github.com/carlonicora/nextjs-jsonapi/commit/acb39affdd6892ac0c40d16865bd5084304173ca))

## [1.87.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.87.1...v1.87.2) (2026-05-05)

### 📦 Code Refactoring

* **FormBlockNote:** enhance className and stretch props for better layout control ([bcea3f8](https://github.com/carlonicora/nextjs-jsonapi/commit/bcea3f8126a25a93d4c4d3a54b39247ad51234ba))

## [1.87.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.87.0...v1.87.1) (2026-05-05)

### 📦 Code Refactoring

* **url.rewriter:** remove unused locale import and dependency ([a47df2b](https://github.com/carlonicora/nextjs-jsonapi/commit/a47df2b82c292f628a9c96a5d62f68a93e987770))

## [1.87.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.86.0...v1.87.0) (2026-05-05)

### 🚀 Features

* **editor:** add mention support with inline content and suggestion menu ([68891b4](https://github.com/carlonicora/nextjs-jsonapi/commit/68891b45ebef405130369a93e05abfced42b59f4))
* **editor:** integrate floating-ui for improved suggestion menu positioning ([b24c499](https://github.com/carlonicora/nextjs-jsonapi/commit/b24c4990e5000104845d7cdf28436a78764798c0))

### 🐛 Bug Fixes

* **request:** set default revalidation to 0 for caching options ([192bc81](https://github.com/carlonicora/nextjs-jsonapi/commit/192bc81cf9d8489fcedf8f4584cd5fac662b4752))

### 📦 Code Refactoring

* **editor:** improve mention search function and clean up props ([b15a3fd](https://github.com/carlonicora/nextjs-jsonapi/commit/b15a3fd18177ffa85f55ee54d19c199293fcc2e0))

## [1.86.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.85.0...v1.86.0) (2026-05-04)

### 🚀 Features

* **auth:** replace getApiUrl with getPublicApiUrl for OAuth links ([62fe70e](https://github.com/carlonicora/nextjs-jsonapi/commit/62fe70e794c23cc9dce49bc3f97b6bbfbf384a6a))

## [1.85.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.84.0...v1.85.0) (2026-05-04)

### 🚀 Features

* **forms:** add hideSubmit prop to EditorSheet ([77a52fc](https://github.com/carlonicora/nextjs-jsonapi/commit/77a52fc09bd049d6f871a87dc85abc5d28d87b2f))

## [1.84.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.83.0...v1.84.0) (2026-05-04)

### 🚀 Features

* **components:** enhance RoundPageContainer with cookie management for details visibility ([900801b](https://github.com/carlonicora/nextjs-jsonapi/commit/900801bfa12878bea95419ece37aa09861fe0237))

## [1.83.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.82.0...v1.83.0) (2026-05-04)

### 🚀 Features

* **components:** enhance RoundPageContainer with improved tab structure and child rendering ([94c7b57](https://github.com/carlonicora/nextjs-jsonapi/commit/94c7b57803dd5f6764eedce33eb939523bffc069))

## [1.82.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.81.0...v1.82.0) (2026-05-03)

### 🚀 Features

* **components:** add ContentListGrid primitive and onSuccess on CommonDeleter ([15669d7](https://github.com/carlonicora/nextjs-jsonapi/commit/15669d75d4f020777f88b99c99bf207650d4ddc7))

## [1.81.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.80.0...v1.81.0) (2026-04-26)

### 🚀 Features

* **rbac:** add role-centric RBAC administration container ([ebb246d](https://github.com/carlonicora/nextjs-jsonapi/commit/ebb246d74f1f53dd569861b0b92489f3b0bdc40b))

## [1.80.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.79.0...v1.80.0) (2026-04-26)

### 🚀 Features

* **assistant-message:** tabbed message sources panel with library-side fetch ([66d874d](https://github.com/carlonicora/nextjs-jsonapi/commit/66d874d0e5a65f7723b06dcd93cba130eaea6c96))
* group assistant and responder agents in a single call ([31fbc4b](https://github.com/carlonicora/nextjs-jsonapi/commit/31fbc4be72add6123fb23a50cbd813fe716766ae))

## [1.79.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.78.0...v1.79.0) (2026-04-25)

### 🚀 Features

* **rbac:** declarative matrix UI with sidebar + detail layout ([dc72151](https://github.com/carlonicora/nextjs-jsonapi/commit/dc72151aedda7f02b7ae7f4a071ead0954ed309a))

### 💎 Styles

* **rbac:** prettier reformat ([38e5d39](https://github.com/carlonicora/nextjs-jsonapi/commit/38e5d39839efcccec4046b225f8f52c833df34cc))

## [1.78.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.77.3...v1.78.0) (2026-04-23)

### 🚀 Features

* **assistant-message:** add buildOptimistic factory for optimistic UI echo ([d99495c](https://github.com/carlonicora/nextjs-jsonapi/commit/d99495c5dac2d310b7b99db707d3c8cf9bbedf14))
* **assistant:** add failedMessageIds + retrySend to context value ([467f883](https://github.com/carlonicora/nextjs-jsonapi/commit/467f883920b6e307d8fe043811eb5be68ec5a920))
* **assistant:** chat UI redesign — polymorphic refs, thread context, sidebar ([271698c](https://github.com/carlonicora/nextjs-jsonapi/commit/271698c0d25d4cf43b2592058b4609967e6df7a9))
* **assistant:** error affordance + retry control on failed user messages ([6907c40](https://github.com/carlonicora/nextjs-jsonapi/commit/6907c4078a9b42f3e4183856a9349bd856667840))
* **assistant:** optimistic user-message echo on append ([edce9dd](https://github.com/carlonicora/nextjs-jsonapi/commit/edce9dd773c6bb4b7d1b26f0bb6a5056875c5079))
* **assistant:** track failed optimistic sends + support retrySend ([3546f1b](https://github.com/carlonicora/nextjs-jsonapi/commit/3546f1b3406438bb5bb085c76ad55eba4802e7d9))
* **features/assistant:** chat UI as library feature ([281225b](https://github.com/carlonicora/nextjs-jsonapi/commit/281225bf3991be129b4fa2589954e0d17a388d2f))

### 🐛 Bug Fixes

* **assistant:** clear messages and reset URL on startNew ([264d80d](https://github.com/carlonicora/nextjs-jsonapi/commit/264d80d2129474a9e7d95e21e9ab3d436efb3001))
* **assistant:** enhance AssistantProvider with breadcrumbs and title generation ([60751b6](https://github.com/carlonicora/nextjs-jsonapi/commit/60751b60397eb7912c51fab7716cfbb58243e947))
* **assistant:** resolve current user null issue on token update and enhance thread view logic ([c712961](https://github.com/carlonicora/nextjs-jsonapi/commit/c7129614bf6ffce974521b184406089f5d10dd12))
* **auth:** stop wiping currentUser when token cookie is absent ([5782632](https://github.com/carlonicora/nextjs-jsonapi/commit/578263208d1e0b269bb6174ab320b3328460d508))
* **MessageItem:** streamline retry button implementation for failed messages ([3ec6755](https://github.com/carlonicora/nextjs-jsonapi/commit/3ec6755f04e9417fd8e2f693e2f87ca7dd7a6660))

### 💎 Styles

* **assistant-context:** drop unused react-hooks/exhaustive-deps disable ([69ac00e](https://github.com/carlonicora/nextjs-jsonapi/commit/69ac00ef173e2b143b466cd852ade836b6a74a98))
* **assistant:** prettier auto-format carry-over from lint --fix ([a335f38](https://github.com/carlonicora/nextjs-jsonapi/commit/a335f385f34c1e8002a5e01a75ffb39e8260be56))
* **features/assistant:** format via lint --fix ([cc99ed0](https://github.com/carlonicora/nextjs-jsonapi/commit/cc99ed031e8a23ab89781f523ea0476d2263eae8))

### 📦 Code Refactoring

* **assistant:** fix server/client boundary — dehydrate props, drop AssistantsView middleman ([42dcc88](https://github.com/carlonicora/nextjs-jsonapi/commit/42dcc887e3405bf4552c461efcf8a99289c0d993))
* **auth:** await updateToken before writing userAtom in refreshUser ([ccc425d](https://github.com/carlonicora/nextjs-jsonapi/commit/ccc425dac55ff0f7ba74d2f132a1f25093b1a607))
* **tests:** simplify JSX structure in CurrentUserContext tests ([337a0c7](https://github.com/carlonicora/nextjs-jsonapi/commit/337a0c79ca6db9c82cace8c592920521d1f09fd5))

### 🚨 Tests

* **assistant:** lock in optimistic echo for first-message (new-thread) flow ([502b738](https://github.com/carlonicora/nextjs-jsonapi/commit/502b7384165338217d24d8f99b3c0337c29f68bf))

## [1.77.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.77.2...v1.77.3) (2026-04-16)

### 🐛 Bug Fixes

* avoid errors on empty vapid keys ([1e75d01](https://github.com/carlonicora/nextjs-jsonapi/commit/1e75d01366ebe11609bf0970d11e3ac5227ec5b9))

## [1.77.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.77.1...v1.77.2) (2026-04-14)

### ♻️ Chores

* update Node.js version to 24 and remove npm upgrade step ([fc60455](https://github.com/carlonicora/nextjs-jsonapi/commit/fc604551bacab5c85df142785d233a8dcfb60fa8))

## [1.77.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.77.0...v1.77.1) (2026-03-31)

### 📦 Code Refactoring

* consolidate imports from contexts and adjust spacing in RoundPageContainer ([672fbbc](https://github.com/carlonicora/nextjs-jsonapi/commit/672fbbc798bf58be2a6dd14c5040e7f3d1ff10e5))

## [1.77.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.76.0...v1.77.0) (2026-03-30)

### 🚀 Features

* update EditorSheetProps to use ReactNode for title and description ([3fbdf96](https://github.com/carlonicora/nextjs-jsonapi/commit/3fbdf9693d610f68466dc11a253094a626ec975d))

## [1.76.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.75.0...v1.76.0) (2026-03-28)

### 🚀 Features

* add useRef to track dialog open state in EditorSheet and reset form accordingly ([e472bb5](https://github.com/carlonicora/nextjs-jsonapi/commit/e472bb5c93264c71fa63b865796df5dd1857e628))

## [1.75.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.74.0...v1.75.0) (2026-03-26)

### 🚀 Features

* implement EntityMultiSelector component and integrate into forms ([f3cbf8e](https://github.com/carlonicora/nextjs-jsonapi/commit/f3cbf8e0721d7ef8e479e67e97db6e1e5870b842))
* refactor HowToMultiSelector and UserMultiSelect to use EntityMultiSelector component ([8f7eb68](https://github.com/carlonicora/nextjs-jsonapi/commit/8f7eb688836206d6f4ee968979442a3159f2ccec))

## [1.74.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.73.0...v1.74.0) (2026-03-26)

### 🚀 Features

* add identifier getter to ApiDataInterface ([b9fc43c](https://github.com/carlonicora/nextjs-jsonapi/commit/b9fc43c2c21101506e677f63bf92a9eab5aadab0))
* add identifier getter to mock classes and update createMockApiData function ([645fb48](https://github.com/carlonicora/nextjs-jsonapi/commit/645fb485a668d7e02b630e0b40d6d2f2ebcd7a8e))
* add identifier param to ModuleFactory type ([c40544c](https://github.com/carlonicora/nextjs-jsonapi/commit/c40544c7669130ea212ecaf14734edb0fedb51c4))

### 🐛 Bug Fixes

* add identifier to mock objects in useRbacState test ([a2b9681](https://github.com/carlonicora/nextjs-jsonapi/commit/a2b9681bf698385de6f5cba3a6337309b2948b5a))
* wrap RecentPagesNavigator dropdown in DropdownMenuGroup ([3b9dc06](https://github.com/carlonicora/nextjs-jsonapi/commit/3b9dc06bce505f037c1ffc57fa5da139dda6403c))

### 🚨 Tests

* add unit tests for AbstractApiData.identifier getter ([05b401b](https://github.com/carlonicora/nextjs-jsonapi/commit/05b401b7396a587ff80ba471dd1f32c7dce7c465))

## [1.73.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.72.0...v1.73.0) (2026-03-26)

### 🚀 Features

* add findByFeature method to ModuleRegistryClass for module retrieval by feature ([8859fd5](https://github.com/carlonicora/nextjs-jsonapi/commit/8859fd563e25e73bb35b569c174c87a9b1ce2c06))
* add optional icon field to SharedContext title ([e518a3e](https://github.com/carlonicora/nextjs-jsonapi/commit/e518a3e6d16f22ee3fad5272f820f133161a2370))

## [1.72.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.71.0...v1.72.0) (2026-03-23)

### 🚀 Features

* add optional title and description override props to EditorSheet ([8ea473a](https://github.com/carlonicora/nextjs-jsonapi/commit/8ea473a116910775a8a14dfc1e3efb18eda41077))

### 💎 Styles

* auto-format EditorSheet ([f18aaf4](https://github.com/carlonicora/nextjs-jsonapi/commit/f18aaf45aa128960a434c21152e05671189e2a0c))

## [1.71.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.70.0...v1.71.0) (2026-03-19)

### 🚀 Features

* **lib:** add HeaderLeftContentContext for header left slot ([94d9b91](https://github.com/carlonicora/nextjs-jsonapi/commit/94d9b91fd79d1a601560f8c7819319226f9bdc8f))
* **lib:** add hideChevron prop to NavigationMenuTrigger ([ea4efbf](https://github.com/carlonicora/nextjs-jsonapi/commit/ea4efbfca861a8995fb265a1b050af673244c45a))
* **lib:** add leftContent prop to Header component ([283d0fb](https://github.com/carlonicora/nextjs-jsonapi/commit/283d0fb13815dcdd609e133493d93794cfabfe75))
* **lib:** wire HeaderLeftContentContext into page containers ([129202e](https://github.com/carlonicora/nextjs-jsonapi/commit/129202ef621c17299e7499c3ec8b37eac99a328c))

### 💎 Styles

* format Header component for better readability ([52514b5](https://github.com/carlonicora/nextjs-jsonapi/commit/52514b5b0a5c03b9ea88327767077e43e8381fa3))

## [1.70.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.69.0...v1.70.0) (2026-03-19)

### 🚀 Features

* add isRequired prop to FormSelect ([73a7742](https://github.com/carlonicora/nextjs-jsonapi/commit/73a77421e598ecd786020787903f1337317d11fc))
* **nextjs-jsonapi:** add inlineContentSpecs and renderOverlays props to BlockNoteEditor ([df9cc07](https://github.com/carlonicora/nextjs-jsonapi/commit/df9cc07cae80c47e10d294585caae204a0e0e5ac))

## [1.69.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.68.0...v1.69.0) (2026-03-18)

### 🚀 Features

* **how-to:** adapt interface and model to extend Content ([e2b6ca5](https://github.com/carlonicora/nextjs-jsonapi/commit/e2b6ca5afb44f4a507c7034d9488593944600c46))
* **how-to:** adapt service with library-relative imports ([ac5187e](https://github.com/carlonicora/nextjs-jsonapi/commit/ac5187e3e6d1e4bba95fd77112325caac5373650))
* **how-to:** add fields, module, barrel exports and registry ([62dcb9d](https://github.com/carlonicora/nextjs-jsonapi/commit/62dcb9d6a623f4b0cf3052515d06938d6e289cdc))
* **how-to:** add fullWidth prop to HowToList and update HowToListContainer ([23bf6ef](https://github.com/carlonicora/nextjs-jsonapi/commit/23bf6efe198b1a98dad4299da78b0bd39d6fd65a))
* **how-to:** add moduleId and icon to HowToModule ([92b188b](https://github.com/carlonicora/nextjs-jsonapi/commit/92b188be4e49d641a765aff43c18dc6471ae3b46))
* **how-to:** add UI components with library-relative imports ([0367462](https://github.com/carlonicora/nextjs-jsonapi/commit/0367462bce964899ed425d3297047303b7ba6bbd))
* **how-to:** raw relocation of generated frontend module ([c5ac96d](https://github.com/carlonicora/nextjs-jsonapi/commit/c5ac96db22edee615727d227a97e6261c797566b))
* **how-to:** replace page text inputs with searchable dropdowns ([0f13ced](https://github.com/carlonicora/nextjs-jsonapi/commit/0f13ceda8f16889494e4b02178641a797620949c))
* **howto:** update pageUrl to administration path ([3512e31](https://github.com/carlonicora/nextjs-jsonapi/commit/3512e31788785f376734ffd6264a5fd438b6a1fb))

### 🐛 Bug Fixes

* **how-to:** remove permission check that hid create button ([f2fec91](https://github.com/carlonicora/nextjs-jsonapi/commit/f2fec91fb102fcc55f5a74a661503f165c2dda3c))
* use string type for HowTo table generator registration ([07df9d5](https://github.com/carlonicora/nextjs-jsonapi/commit/07df9d557cf0cb8532a9df176de832d1fb84f694))

### 💎 Styles

* auto-format HowTo files per linter rules ([6bfb455](https://github.com/carlonicora/nextjs-jsonapi/commit/6bfb455be539ebbb8bf129ac84c7a5347e617f0b))

### 📦 Code Refactoring

* **how-to:** use EditorSheet instead of custom Dialog in HowToEditor ([1c26470](https://github.com/carlonicora/nextjs-jsonapi/commit/1c264704aec6dcd081d34e07b99a643cccc60ba8))

## [1.68.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.67.0...v1.68.0) (2026-03-18)

### 🚀 Features

* use dedicated patchAvatar endpoint for user avatar updates ([5fef9a7](https://github.com/carlonicora/nextjs-jsonapi/commit/5fef9a74e1eb6ce20dbb226edbc476ed424cfd7e))

### 🐛 Bug Fixes

* pass all user fields in avatar update to prevent data wipe ([b2325d7](https://github.com/carlonicora/nextjs-jsonapi/commit/b2325d73df40a128f38f842c6b017c980e0e7886))
* use UserService.update with required fields for avatar patching ([419d292](https://github.com/carlonicora/nextjs-jsonapi/commit/419d292b4dc70428f41e2cf9113b11520bb14a90))

## [1.67.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.66.0...v1.67.0) (2026-03-16)

### 🚀 Features

* move EditableAvatar component to nextjs-jsonapi library ([163a570](https://github.com/carlonicora/nextjs-jsonapi/commit/163a5701b6c7f4ae2e5155c9d939157189177b68))
* replace UserDetails with UserContent following modern Content pattern ([c2462db](https://github.com/carlonicora/nextjs-jsonapi/commit/c2462dba6bbf1cc74a9360c7a4b7c3cb3f4ac100))

### 🐛 Bug Fixes

* **company:** streamline company update/create logic in CompanyEditorInternal ([5866190](https://github.com/carlonicora/nextjs-jsonapi/commit/58661909a832a2be006ebb742e5ae1c195a47608))
* make User.createJsonApi conditional and add UserService.patch for safe partial updates ([87b83a6](https://github.com/carlonicora/nextjs-jsonapi/commit/87b83a6e0543b55ca126ab92266b4d8a1e6dc033))

### 📦 Code Refactoring

* **role:** improve layout and accessibility in FormRoles component ([bef3e4f](https://github.com/carlonicora/nextjs-jsonapi/commit/bef3e4f72afb18b4c96f92deb89b2394c988216a))
* update user components ([cf2ebef](https://github.com/carlonicora/nextjs-jsonapi/commit/cf2ebef44508c3338647d901a6b2506267bbf8af))
* **user:** enhance UserEditor component structure and logic for better maintainability ([0ee2e06](https://github.com/carlonicora/nextjs-jsonapi/commit/0ee2e062a98b9f02aa9275a9c57b0c7a554ff929))

## [1.66.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.65.1...v1.66.0) (2026-03-15)

### 🚀 Features

* add shared fiscal data components and utilities ([8610923](https://github.com/carlonicora/nextjs-jsonapi/commit/8610923e452d982bf8d6a1734682d573cb287eb8))
* **company:** add address and fiscal_data fields to interface ([5524663](https://github.com/carlonicora/nextjs-jsonapi/commit/5524663bdc69c9ee36eee29a5b7f6429a1c0cc74))
* **company:** add address and fiscal_data to model rehydrate/createJsonApi ([5605608](https://github.com/carlonicora/nextjs-jsonapi/commit/5605608a6d54d6a17561307c7b5d4c43391a6157))
* **company:** add CompanyContent display component and integrate into CompanyDetails ([8d20067](https://github.com/carlonicora/nextjs-jsonapi/commit/8d200678ba9e31c6ce21d36287952ef46182cd49))
* **company:** enhance CompanyContent with logo and actions support ([904189e](https://github.com/carlonicora/nextjs-jsonapi/commit/904189eb5c1810dd6c5b7b356f617ca8bbe38d2e))
* **company:** extend CompanyEditor with address and fiscal data fields ([843c40a](https://github.com/carlonicora/nextjs-jsonapi/commit/843c40ace800500dc851848b9f16cddaa43378c3))

### 🐛 Bug Fixes

* add h-full class to container for consistent height ([acfa55b](https://github.com/carlonicora/nextjs-jsonapi/commit/acfa55b766b4b7cd091973b31f64896861ff6449))
* **navigation:** update DropdownMenuTrigger to use render prop for better compatibility ([14eb69b](https://github.com/carlonicora/nextjs-jsonapi/commit/14eb69b36ce92d88184c0a133884131023534d0c))

### 💎 Styles

* apply linter formatting to fiscal components ([25ed230](https://github.com/carlonicora/nextjs-jsonapi/commit/25ed230152778c7b88824e46c06d3ccebf45d506))
* **company:** improve formatting and consistency in CompanyContent component ([c01fbf8](https://github.com/carlonicora/nextjs-jsonapi/commit/c01fbf82cfabe36868637babe8b2ac8fcdf4bc1f))

### 📦 Code Refactoring

* **company:** simplify CompanyEditor and CompanyConfigurationEditor components with EditorSheet integration ([6b25878](https://github.com/carlonicora/nextjs-jsonapi/commit/6b2587830ccbd9dda991bbb7716b2d11ced076b9))

## [1.65.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.65.0...v1.65.1) (2026-03-14)

### 🐛 Bug Fixes

* increase ITEMS_TO_DISPLAY from 3 to 4 for improved navigation ([80b9fdc](https://github.com/carlonicora/nextjs-jsonapi/commit/80b9fdc5cef4bf67b30d49243dc03fb1eb49e656))

## [1.65.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.64.0...v1.65.0) (2026-03-13)

### 🚀 Features

* **audit-log:** add audit log module, service, and interface ([f88d625](https://github.com/carlonicora/nextjs-jsonapi/commit/f88d6256cf6074105a983ddb697e3dbf2283dbf5))

## [1.64.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.63.0...v1.64.0) (2026-03-13)

### 🚀 Features

* **company:** add Building2Icon to CompanyModule ([9f9548f](https://github.com/carlonicora/nextjs-jsonapi/commit/9f9548f794c3e78bb2cfec75d5e7a77d8fbb59fa))
* **company:** add configurationEditorSlot to CompanyProvider and CompanyContainer ([039da4b](https://github.com/carlonicora/nextjs-jsonapi/commit/039da4b1059224a6e194783585aa7360d7bbb316))
* **company:** enhance CompanyDetails with TokenStatusIndicator and config display ([477c80c](https://github.com/carlonicora/nextjs-jsonapi/commit/477c80ca3ab84378472586094b1d2f734af3e3ff))
* **company:** refactor CompanyConfigurationEditor to use props for default values and form schema ([bcd2b33](https://github.com/carlonicora/nextjs-jsonapi/commit/bcd2b3378810c4de673e1866ad3b34ace94f7da3))
* **company:** remove CompanyConfigurationRegionalForm component ([8df6995](https://github.com/carlonicora/nextjs-jsonapi/commit/8df6995f0744d077eb35a91b65f26d81cba31b1e))
* **company:** replace config editor with country/currency regional settings ([5933eb9](https://github.com/carlonicora/nextjs-jsonapi/commit/5933eb90c3992294b59ec5fae3990d7daeb2e0c5))
* **user:** add UsersIcon to UserModule ([8662151](https://github.com/carlonicora/nextjs-jsonapi/commit/8662151e4c521c24b1fc533ea47fbf205dce4219))

### 💎 Styles

* apply lint formatting fixes ([7f1d4b1](https://github.com/carlonicora/nextjs-jsonapi/commit/7f1d4b112b02260c4f405ffe80d9f47702be2b34))

## [1.63.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.62.0...v1.63.0) (2026-03-13)

### 🚀 Features

* **Selector:** enhance search functionality and update UI components ([5b64fa0](https://github.com/carlonicora/nextjs-jsonapi/commit/5b64fa0f98e78ab3bac2faf50705fb40b9ae0a44))

## [1.62.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.61.1...v1.62.0) (2026-03-12)

### 🚀 Features

* **TableCellAvatar:** add className prop for customizable styling ([79a80a3](https://github.com/carlonicora/nextjs-jsonapi/commit/79a80a3364d1b859aef4eb11fb5cfd1802e42e24))

## [1.61.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.61.0...v1.61.1) (2026-03-12)

### 💎 Styles

* **sheet:** add rounded corners to left/right side sheets ([89335ad](https://github.com/carlonicora/nextjs-jsonapi/commit/89335ad8af86d2bff3de5c974d92cb8374a40822))

## [1.61.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.60.0...v1.61.0) (2026-03-11)

### 🚀 Features

* add EditorSheet reusable component to nextjs-jsonapi ([7923b27](https://github.com/carlonicora/nextjs-jsonapi/commit/7923b279661ac0f01060b2857bf3a74f9f9d1bae))

### 🚨 Tests

* add EditorSheet component tests ([6b50283](https://github.com/carlonicora/nextjs-jsonapi/commit/6b50283ae8fd1fe52cb5cc88c782958d13f0761d))

## [1.60.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.59.0...v1.60.0) (2026-03-10)

### 🚀 Features

* **nextjs-jsonapi:** add CommonEditorDiscardDialog component ([2a0b8dd](https://github.com/carlonicora/nextjs-jsonapi/commit/2a0b8ddcb2f5ad12cab41a4ff3026da06d4ed681))
* **nextjs-jsonapi:** add useEditorDialog hook for centralized editor dialog state ([019a549](https://github.com/carlonicora/nextjs-jsonapi/commit/019a5493aedfb9aaeb2f832a2a101369d9ac201c))
* **nextjs-jsonapi:** export new editor dialog utilities and update editor template ([48aa347](https://github.com/carlonicora/nextjs-jsonapi/commit/48aa3471b270af66dbc5da799266a966b05b19b9))

### 📦 Code Refactoring

* simplified content table title ([19a3d24](https://github.com/carlonicora/nextjs-jsonapi/commit/19a3d24f7369ae4d35a3f922237ff97188e78f6c))
* streamline useEditorDialog function signature ([2f99106](https://github.com/carlonicora/nextjs-jsonapi/commit/2f99106f34d57eba5206e859cf7c09a9b1e81837))

## [1.59.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.58.5...v1.59.0) (2026-03-10)

### 🚀 Features

* add forceHeader prop to RoundPageContainer and RoundPageContainerTitle for conditional rendering ([bb94d66](https://github.com/carlonicora/nextjs-jsonapi/commit/bb94d6617279e1f801accbe734dbe45151779237))

## [1.58.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.58.4...v1.58.5) (2026-03-09)

### 🐛 Bug Fixes

* format inputMode assignment for better readability ([a8826c2](https://github.com/carlonicora/nextjs-jsonapi/commit/a8826c2c65e87431cc75a77cd9ab5960e5d49f09))

## [1.58.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.58.3...v1.58.4) (2026-03-09)

### 🐛 Bug Fixes

* update FormInput to support decimal type and adjust test cases accordingly ([8864a85](https://github.com/carlonicora/nextjs-jsonapi/commit/8864a85797d5abe81ed1acbdd69296c2db0fe9f4))

## [1.58.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.58.2...v1.58.3) (2026-03-09)

### 🐛 Bug Fixes

* refine currency input handling and adjust input type attributes ([19d9cb1](https://github.com/carlonicora/nextjs-jsonapi/commit/19d9cb100e1ad90204c8982720fe3fbdf2f95a9d))

## [1.58.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.58.1...v1.58.2) (2026-03-08)

### 🚨 Tests

* update footer visibility test description and add title prop ([9bf40e0](https://github.com/carlonicora/nextjs-jsonapi/commit/9bf40e0384696d4e4a1c371bbe6a75e25d970e38))

## [1.58.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.58.0...v1.58.1) (2026-03-08)

### 📦 Code Refactoring

* **EntityAvatar, TableCellAvatar:** improve formatting and readability of component code ([3e617b2](https://github.com/carlonicora/nextjs-jsonapi/commit/3e617b21b4baa66c99d03fb3eb9166eabb45d941))

## [1.58.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.57.1...v1.58.0) (2026-03-08)

### 🚀 Features

* add EntityAvatar and TableCellAvatar components with initials fallback ([7acaafe](https://github.com/carlonicora/nextjs-jsonapi/commit/7acaafe0e45213b154049b9a8d4b1f12761074a0))

## [1.57.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.57.0...v1.57.1) (2026-03-08)

### 🐛 Bug Fixes

* **ContentListTable:** only show footer when pagination is available ([738a538](https://github.com/carlonicora/nextjs-jsonapi/commit/738a538d978d9ef36b4686f3c8d3aaf3a2bf5882))

## [1.57.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.56.2...v1.57.0) (2026-03-08)

### 🚀 Features

* **nextjs-jsonapi:** fetch Place Details for address components on selection ([f0e414f](https://github.com/carlonicora/nextjs-jsonapi/commit/f0e414f72be63e340a379b8a36096a873501f0c4))

### 🐛 Bug Fixes

* **FormPlaceAutocomplete:** streamline fetch request for address components ([1bbdd27](https://github.com/carlonicora/nextjs-jsonapi/commit/1bbdd27628dcf237586f563f32e7e7334906ec4b))

## [1.56.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.56.1...v1.56.2) (2026-03-06)

### 🐛 Bug Fixes

* **FormPlaceAutocomplete:** remove overly restrictive includedPrimaryTypes default ([b093d01](https://github.com/carlonicora/nextjs-jsonapi/commit/b093d01db9750f6b2afdc09eb735abea996eff76))

## [1.56.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.56.0...v1.56.1) (2026-03-03)

### 🐛 Bug Fixes

* **RoundPageContainer:** update tab handling to use activeTab state and improve key assignment ([75e5d46](https://github.com/carlonicora/nextjs-jsonapi/commit/75e5d4668678af2ff56ac33d980672f5dd7426d1))

## [1.56.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.55.2...v1.56.0) (2026-03-03)

### 🚀 Features

* **FormSelect:** add allowEmpty prop for clearable select fields ([fbfd37b](https://github.com/carlonicora/nextjs-jsonapi/commit/fbfd37bbce10a4b8dffdd0033ecf07e3e95285b7))

## [1.55.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.55.1...v1.55.2) (2026-03-03)

### 🐛 Bug Fixes

* match UserSelector trigger styling to Input component and use anchor-width for popover ([aec9692](https://github.com/carlonicora/nextjs-jsonapi/commit/aec9692dd7cda0cf957ab6eaaa4107c0661fd035))

## [1.55.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.55.0...v1.55.1) (2026-03-03)

### 🐛 Bug Fixes

* adjust title styling in AttributeElement for consistency ([f70f1d2](https://github.com/carlonicora/nextjs-jsonapi/commit/f70f1d2a9b9b3332e08ec96864066b6f0becf9ff))

## [1.55.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.54.1...v1.55.0) (2026-03-03)

### 🚀 Features

* add optional key property to Tab type for enhanced flexibility ([beb8c3a](https://github.com/carlonicora/nextjs-jsonapi/commit/beb8c3a0623f3b090fd6c6d1ce477b32e7858bcd))
* enhance RoundPageContainer with URL rewriting and default tab selection ([ebc795d](https://github.com/carlonicora/nextjs-jsonapi/commit/ebc795dcfe03ce661b55ec73c73cb08b0818f637))
* include additionalParameters in useUrlRewriter for improved URL generation ([b0874ad](https://github.com/carlonicora/nextjs-jsonapi/commit/b0874adea978f28c8e354a02a3f1b72858d61175))

## [1.54.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.54.0...v1.54.1) (2026-03-03)

### 🐛 Bug Fixes

* add onEmptyChange callback to FormBlockNote for handling empty state ([63a77e6](https://github.com/carlonicora/nextjs-jsonapi/commit/63a77e62df83d2709251e136812a4bb38b3ec305))

## [1.54.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.53.1...v1.54.0) (2026-03-03)

### 🚀 Features

* add FormBlockNote ([86dfca3](https://github.com/carlonicora/nextjs-jsonapi/commit/86dfca31916f97ec9022b392f00822ff95526fe5))
* add fullwidth option to round page container ([8b2209a](https://github.com/carlonicora/nextjs-jsonapi/commit/8b2209ae1062fff99227e892115c3d6a21402b8e))
* add fullwith to hide title and borders  in content list table ([08a30ad](https://github.com/carlonicora/nextjs-jsonapi/commit/08a30ad480c160fabb8ee8fa24c342e6a5443867))

## [1.53.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.53.0...v1.53.1) (2026-03-02)

### 🐛 Bug Fixes

* correct module generation ([348f479](https://github.com/carlonicora/nextjs-jsonapi/commit/348f4794b911c417f89d91540abd94f45f579944))

## [1.53.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.52.0...v1.53.0) (2026-03-02)

### 🚀 Features

* add rbac generator ([379fe69](https://github.com/carlonicora/nextjs-jsonapi/commit/379fe698ad62dfc960e4901484b98f57f011515d))

### 🐛 Bug Fixes

* correct container ([814439c](https://github.com/carlonicora/nextjs-jsonapi/commit/814439c17f9b57d7a9f6fb2fb3cc691a36ef93ec))

## [1.52.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.51.0...v1.52.0) (2026-02-25)

### 🚀 Features

* refactor templates and add alias support ([99a9918](https://github.com/carlonicora/nextjs-jsonapi/commit/99a991818d9bec45e11d982b2b497568ef2c067b))

### 🐛 Bug Fixes

* update class names for selected states in CommandItem and CommandShortcut ([d3393ab](https://github.com/carlonicora/nextjs-jsonapi/commit/d3393abd279585131c020120fadb5f458cfff6e6))

### 📦 Code Refactoring

* remove unnecessary line breaks in Header component ([9f157ad](https://github.com/carlonicora/nextjs-jsonapi/commit/9f157addd809c5ab960230a020f55a80f86fccee))
* simplify RoundPageContainer props and enhance children rendering ([da48c8e](https://github.com/carlonicora/nextjs-jsonapi/commit/da48c8e7c95bcdccc6419c2cec1eecc16b34e2d9))

## [1.51.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.50.0...v1.51.0) (2026-02-23)

### 🚀 Features

* add round page container ([1785d1f](https://github.com/carlonicora/nextjs-jsonapi/commit/1785d1fe249cef2ef16a9cea678fc3b5a32779a1))

### 🐛 Bug Fixes

* correct linting ([2986a39](https://github.com/carlonicora/nextjs-jsonapi/commit/2986a39df7c96f9daee14599d088897ec29b85dc))

## [1.50.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.49.0...v1.50.0) (2026-02-16)

### 🚀 Features

* enhance relationship handling with alias support and validation ([b0e2fe7](https://github.com/carlonicora/nextjs-jsonapi/commit/b0e2fe7f097fe329768a3889846caae80752113d))

### 🐛 Bug Fixes

* correct import of multi-entity schema ([9860306](https://github.com/carlonicora/nextjs-jsonapi/commit/9860306dd4cefe8b18516009423aedb57ed746ed))

## [1.49.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.48.3...v1.49.0) (2026-02-14)

### 🚀 Features

* add portal support for dropdown in MultipleSelector to improve rendering in overflow containers ([30e343a](https://github.com/carlonicora/nextjs-jsonapi/commit/30e343ac125747a7d379d225d731ee9b781d8610))

### 🐛 Bug Fixes

* add jotai dependencies to external list in tsup config ([8403e71](https://github.com/carlonicora/nextjs-jsonapi/commit/8403e712d91cf04fce7460d1de3b4d98819be0c0))

## [1.48.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.48.2...v1.48.3) (2026-02-12)

### 🐛 Bug Fixes

* add group class to TableRow for improved hover effects ([9d7edfa](https://github.com/carlonicora/nextjs-jsonapi/commit/9d7edfab9dbd4a419929be84181d2fa640919d54))
* allow overwriting existing table generator hooks in TableGeneratorRegistry ([8481b39](https://github.com/carlonicora/nextjs-jsonapi/commit/8481b3901f4d59b3640ce9a9251a62a77d1c2f9e))

### 💎 Styles

* update flex alignment in ContentTitle component ([14e47c6](https://github.com/carlonicora/nextjs-jsonapi/commit/14e47c6bd700b270844fc998cc0510ef5bcdd950))

### ♻️ Chores

* add @handlewithcare/prosemirror-inputrules dependency ([3d1d9be](https://github.com/carlonicora/nextjs-jsonapi/commit/3d1d9be1d3e31bf078270654d484a77a0cca73d1))

## [1.48.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.48.1...v1.48.2) (2026-02-11)

### 🐛 Bug Fixes

* remove UserTopic and UserExpertise from FoundationModuleDefinitions ([e0253c7](https://github.com/carlonicora/nextjs-jsonapi/commit/e0253c7a4749bf04ec439c5b8584489a09ebb1d9))

## [1.48.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.48.0...v1.48.1) (2026-02-11)

### 🐛 Bug Fixes

* add type annotation for onClick event in UserAvatarList component ([1da935f](https://github.com/carlonicora/nextjs-jsonapi/commit/1da935f962f50f1efe5e64ba9910aeffd8d09f4a))
* export UserAvatarList component from widgets index ([07aa56b](https://github.com/carlonicora/nextjs-jsonapi/commit/07aa56b7fee88a61993d0c72ecbfde667d07ec0c))

## [1.48.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.47.2...v1.48.0) (2026-02-11)

### 🚀 Features

* refactor multi-selector component and improve user multi-select functionality ([f397a28](https://github.com/carlonicora/nextjs-jsonapi/commit/f397a283a7095c172f87fdc813a67b28ff805fb3))

### 🐛 Bug Fixes

* add missing commas in function parameters and JSX elements for consistency ([f40444b](https://github.com/carlonicora/nextjs-jsonapi/commit/f40444b5255b310d3aaf3e3e0a33a9c2dba05dd5))

## [1.47.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.47.1...v1.47.2) (2026-02-11)

### 🐛 Bug Fixes

* simplify default expanded state handling in ContentListTable ([a8c59de](https://github.com/carlonicora/nextjs-jsonapi/commit/a8c59deef2322d2c9c52d6de647236fafbf97fff))
* update default expanded state handling in ContentListTable ([2a02f83](https://github.com/carlonicora/nextjs-jsonapi/commit/2a02f839282b80fd4db82ab362bc6cfd9a0bcd08))

## [1.47.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.47.0...v1.47.1) (2026-02-11)

### 🐛 Bug Fixes

* remove console logs ([3ad6160](https://github.com/carlonicora/nextjs-jsonapi/commit/3ad6160d67facebedf48883543fd034487a53058))

## [1.47.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.46.1...v1.47.0) (2026-02-11)

### 🚀 Features

* implement polymorphic relationship handling in AbstractApiData and add tests for DataClassRegistry ([aaef94b](https://github.com/carlonicora/nextjs-jsonapi/commit/aaef94b64fa0dc8b5cbfbf082897c14da2c17f78))

## [1.46.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.46.0...v1.46.1) (2026-02-10)

### 🐛 Bug Fixes

* simplify date cell rendering in cellDate component ([d28de65](https://github.com/carlonicora/nextjs-jsonapi/commit/d28de657d898f58c11a6ab0577bb39d5085928f6))

## [1.46.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.45.4...v1.46.0) (2026-02-10)

### 🚀 Features

* add expandable rows and improve date cell rendering in ContentListTable ([08f75c3](https://github.com/carlonicora/nextjs-jsonapi/commit/08f75c3e7f567c583ec4f95ffdcd1fca22cf5829))

## [1.45.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.45.3...v1.45.4) (2026-02-09)

### 🐛 Bug Fixes

* remove unnecessary bottom padding from PageContainer main element ([0454fb8](https://github.com/carlonicora/nextjs-jsonapi/commit/0454fb8e8d4cf34080195fa6987a6ce1a996cb2d))

## [1.45.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.45.2...v1.45.3) (2026-02-07)

### 🐛 Bug Fixes

* add optional 'include' field to ApiRequestDataTypeInterface and ModuleWithPermissions ([c6fccae](https://github.com/carlonicora/nextjs-jsonapi/commit/c6fccae59b9ee1c0d549e9b565ee6bfcb3008a2a))

## [1.45.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.45.1...v1.45.2) (2026-02-06)

### 🐛 Bug Fixes

* update next-intl to version 4.8.2 ([1fc5eb8](https://github.com/carlonicora/nextjs-jsonapi/commit/1fc5eb898d38f98ea6fe2ae0daf75965e953e27d))

## [1.45.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.45.0...v1.45.1) (2026-02-05)

### 🐛 Bug Fixes

* update react and react-dom to version 19.2.4 ([ca8021f](https://github.com/carlonicora/nextjs-jsonapi/commit/ca8021f46049ebf30cf38d4a7d93b2160a189b5e))

## [1.45.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.44.2...v1.45.0) (2026-02-05)

### 🚀 Features

* add oauth referral tracking ([0ef3e49](https://github.com/carlonicora/nextjs-jsonapi/commit/0ef3e4993d118a4ccf23a14443ce0405c1ebdd36))
* add referral feature ([b1d7d1b](https://github.com/carlonicora/nextjs-jsonapi/commit/b1d7d1beeca7ae511eb7e7c1ede47565adfc91d1))
* add referral support ([d7ed0f2](https://github.com/carlonicora/nextjs-jsonapi/commit/d7ed0f2df6be2f97ee58594a2787685d7c99abfa))

## [1.44.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.44.1...v1.44.2) (2026-02-01)

### 🐛 Bug Fixes

* add item context to settings translation in UserProvider ([9f00e23](https://github.com/carlonicora/nextjs-jsonapi/commit/9f00e234b2cb0036f1a41fc202294d4c3b8b92a3))
* remove duplicate switch from form switch ([8d0f6ad](https://github.com/carlonicora/nextjs-jsonapi/commit/8d0f6ad2253de9cdf94556a2183c266e75c594ac))

## [1.44.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.44.0...v1.44.1) (2026-02-01)

### 💎 Styles

* correct design of form switch and page content container ([2163553](https://github.com/carlonicora/nextjs-jsonapi/commit/216355338d8ae1355b144b2c42b4eb719e19efd8))

## [1.44.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.43.0...v1.44.0) (2026-02-01)

### 🚀 Features

* add standalone user details ([7947fa8](https://github.com/carlonicora/nextjs-jsonapi/commit/7947fa8e0700c5244279d0a09387d5a183828a61))

## [1.43.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.42.1...v1.43.0) (2026-01-31)

### 🚀 Features

* add testId prop to CommonDeleter and CommonEditorTrigger components ([beb43c6](https://github.com/carlonicora/nextjs-jsonapi/commit/beb43c663772fc254f885102fb1fe5c05e0b23b7))

## [1.42.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.42.0...v1.42.1) (2026-01-31)

### 🐛 Bug Fixes

* correct internationalisation ([2355e8a](https://github.com/carlonicora/nextjs-jsonapi/commit/2355e8a44ee3509fcaae3b30921e111c7f08391d))

## [1.42.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.41.3...v1.42.0) (2026-01-31)

### 🚀 Features

* add icon utilities export to index ([8744402](https://github.com/carlonicora/nextjs-jsonapi/commit/87444027a7d4f7657a1e2882db90008afc545049))

## [1.41.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.41.2...v1.41.3) (2026-01-30)

### 🐛 Bug Fixes

* correct module generator ([cb6c867](https://github.com/carlonicora/nextjs-jsonapi/commit/cb6c867a1718534a6ce412d3e4c0539d2b1af0f3))

## [1.41.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.41.1...v1.41.2) (2026-01-30)

### 📚 Documentation

* add claude.md files ([7a8b64d](https://github.com/carlonicora/nextjs-jsonapi/commit/7a8b64d2c8ca6103db9939cdf9e58f40596d530f))

## [1.41.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.41.0...v1.41.1) (2026-01-28)

### 📚 Documentation

* remove architecture guide and delegate it to main app ([2581417](https://github.com/carlonicora/nextjs-jsonapi/commit/2581417dfbd427c095e49c41acf434fedeaa9e79))

## [1.41.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.40.1...v1.41.0) (2026-01-27)

### 🚀 Features

* add 2fa ([1cace13](https://github.com/carlonicora/nextjs-jsonapi/commit/1cace13abe014a3a6d8759964e3d58cd343bfa68))

### 🐛 Bug Fixes

* correct 2fa ([0af3b6f](https://github.com/carlonicora/nextjs-jsonapi/commit/0af3b6f36f72365d320c3eb09194ec8fdf721beb))
* remove console logs ([c68f7d2](https://github.com/carlonicora/nextjs-jsonapi/commit/c68f7d20b287eaf53691d93e38fdaf450029753f))

## [1.40.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.40.0...v1.40.1) (2026-01-27)

### 📚 Documentation

* add architecture guide ([8144f76](https://github.com/carlonicora/nextjs-jsonapi/commit/8144f76280782e743a97bf591c80b7492a3b4f7e))

## [1.40.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.39.2...v1.40.0) (2026-01-26)

### 🚀 Features

* add waiting list ([b615b4c](https://github.com/carlonicora/nextjs-jsonapi/commit/b615b4c422b1982cab396d15e9dd7f2e983f5995))
* add waiting list ([d0aa8fe](https://github.com/carlonicora/nextjs-jsonapi/commit/d0aa8fef6cd62fb64df8a7dadb1010123435c38c))

## [1.39.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.39.1...v1.39.2) (2026-01-26)

### ♻️ Chores

* update dependencies and refactor resizable components for improved functionality ([c108b86](https://github.com/carlonicora/nextjs-jsonapi/commit/c108b86c8800c79a80ab76cd5aa7bceedb14b7d5))

## [1.39.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.39.0...v1.39.1) (2026-01-25)

### 💎 Styles

* simplify JSX structure in ContentTitle component for improved readability ([dadcb46](https://github.com/carlonicora/nextjs-jsonapi/commit/dadcb4663109347c3001297c977fb58e8f9a22dc))

## [1.39.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.38.3...v1.39.0) (2026-01-25)

### 🚀 Features

* add fullBleed prop to PageContentContainer for flexible content styling ([a7388ee](https://github.com/carlonicora/nextjs-jsonapi/commit/a7388ee3b4cc92ab87a344cbbbd6428efc903967))
* add prioritizeFunctions prop to ContentTitle and SharedContext for flexible layout handling ([3235bac](https://github.com/carlonicora/nextjs-jsonapi/commit/3235bac066855fc37adf710e60ed93433d981cc5))

## [1.38.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.38.2...v1.38.3) (2026-01-22)

### 💎 Styles

* update page content container padding ([9477e70](https://github.com/carlonicora/nextjs-jsonapi/commit/9477e7049b6e1d6c7512fde8c8f8974748b5cd28))

## [1.38.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.38.1...v1.38.2) (2026-01-22)

### 🐛 Bug Fixes

* correct generate-web-modules ([d13b739](https://github.com/carlonicora/nextjs-jsonapi/commit/d13b7392709a8cb457d25590d3eecaaed3ea9917))

## [1.38.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.38.0...v1.38.1) (2026-01-20)

### 🐛 Bug Fixes

* correct redirection on login ([1308de0](https://github.com/carlonicora/nextjs-jsonapi/commit/1308de0ad24ee4c8292ed0a6981137eb16ed9546))

## [1.38.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.37.0...v1.38.0) (2026-01-19)

### 🚀 Features

* add stripe discount code ([f6e43c7](https://github.com/carlonicora/nextjs-jsonapi/commit/f6e43c7e4a9de2610b41ad8ea34b70ed99f41a03))

## [1.37.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.36.1...v1.37.0) (2026-01-19)

### 🚀 Features

* add loading state to MultiSelect component and update UserMultiSelect to utilize it ([88bf0e2](https://github.com/carlonicora/nextjs-jsonapi/commit/88bf0e22c310cfa53754bedc7bf4ac6a021b2ad7))

### 🚨 Tests

* add linting and test validation ([db61ec6](https://github.com/carlonicora/nextjs-jsonapi/commit/db61ec6a4fe474411216895cc40545a451ae383f))

## [1.36.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.36.0...v1.36.1) (2026-01-19)

### 🐛 Bug Fixes

* remove console logs ([630cadc](https://github.com/carlonicora/nextjs-jsonapi/commit/630cadc1aaa460cdeb7c4d593aaf57572a42fdfc))

## [1.36.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.35.0...v1.36.0) (2026-01-19)

### 🚀 Features

* add company deletion ([8994015](https://github.com/carlonicora/nextjs-jsonapi/commit/8994015c7ecad706e9f219cbf2726e4682fee969))

### 🐛 Bug Fixes

* extend user refresh ([dc1d971](https://github.com/carlonicora/nextjs-jsonapi/commit/dc1d9717c01da227f489f80ab86308521c95b882))

## [1.35.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.34.0...v1.35.0) (2026-01-18)

### 🚀 Features

* add shepherdjs onboarding ([faea314](https://github.com/carlonicora/nextjs-jsonapi/commit/faea314b4ff133111f71213875bee6ed8b3d28eb))
* add stripe trial subscription ([125b3f8](https://github.com/carlonicora/nextjs-jsonapi/commit/125b3f8454ce61e7aba9de6131c161d7de6247b2))

### 🐛 Bug Fixes

* correct overflow on cards ([40170c5](https://github.com/carlonicora/nextjs-jsonapi/commit/40170c5a563752e7ab173dcedddb6243272c4247))
* correct vitest output ([fd3afb7](https://github.com/carlonicora/nextjs-jsonapi/commit/fd3afb7ec330796a1a01ebd6a446fcda667da903))
* improve user refresh logic and handle early returns ([8d5b56c](https://github.com/carlonicora/nextjs-jsonapi/commit/8d5b56c3563188cf1e9df0bed752f247ceefe52f))
* remove token visualiser from generic header ([99d5e10](https://github.com/carlonicora/nextjs-jsonapi/commit/99d5e10d8f29e9e666f984d2af52692d5780fc0d))

## [1.34.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.33.0...v1.34.0) (2026-01-17)

### 🚀 Features

* update authentication cookies with fresh user data on user refresh ([27ff52f](https://github.com/carlonicora/nextjs-jsonapi/commit/27ff52f03fb1dec09a2d7de357aeb5fb10874749))

## [1.33.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.32.2...v1.33.0) (2026-01-17)

### 🚀 Features

* add price feature selection ([254f5e4](https://github.com/carlonicora/nextjs-jsonapi/commit/254f5e48a67f1c47254a6d51824fd2a614973b99))
* add total to jsonapi list ([e6d7c71](https://github.com/carlonicora/nextjs-jsonapi/commit/e6d7c71f0d4b8fdd4819597d5c15769f54dd61e1))
* add-feature-sync-subscription-lifecycle ([9eee718](https://github.com/carlonicora/nextjs-jsonapi/commit/9eee7181bb705ded84604512e8b2d1840e633ec6))

### 🐛 Bug Fixes

* add administrator role check to subscription status ([4180c40](https://github.com/carlonicora/nextjs-jsonapi/commit/4180c40ac7ff87b0f549d4b4c00c8cd013761450))
* correct checkPermission with async call ([e66deaf](https://github.com/carlonicora/nextjs-jsonapi/commit/e66deafb146f69718796ee99730b43998320fe55))
* correct overflow ([08cffdc](https://github.com/carlonicora/nextjs-jsonapi/commit/08cffdc1d95ac0a92c01869b1b8b84b5f2e989b8))
* persist user in local storage on user refresh ([7f722a0](https://github.com/carlonicora/nextjs-jsonapi/commit/7f722a08f312ec9855be41e5781ef36425ebc18d))

## [1.32.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.32.1...v1.32.2) (2026-01-15)

### 🐛 Bug Fixes

* update third party login configuration ([1987af0](https://github.com/carlonicora/nextjs-jsonapi/commit/1987af06ac49ce5ebc5b993906b884a893f0047e))

## [1.32.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.32.0...v1.32.1) (2026-01-15)

### 🐛 Bug Fixes

* correct base-ui requirement ([fd705a2](https://github.com/carlonicora/nextjs-jsonapi/commit/fd705a2555524ede7777174ed24aaab6868d4be2))

## [1.32.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.31.1...v1.32.0) (2026-01-14)

### 🚀 Features

* add google oauth ([c95a903](https://github.com/carlonicora/nextjs-jsonapi/commit/c95a903482501b80ad115790ec48369654dd41c3))

## [1.31.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.31.0...v1.31.1) (2026-01-14)

### 🐛 Bug Fixes

* correct GDPR ([5a49c8b](https://github.com/carlonicora/nextjs-jsonapi/commit/5a49c8b8861df8a92a181dd7f4659aee5f913eed))

## [1.31.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.30.0...v1.31.0) (2026-01-14)

### 🚀 Features

* **auth:** add GDPR consent components and registration updates ([1f6b199](https://github.com/carlonicora/nextjs-jsonapi/commit/1f6b1997d048137b8300dad7389ad2fbf6895651))

## [1.30.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.29.6...v1.30.0) (2026-01-14)

### 🚀 Features

* add mdx support ([5be6548](https://github.com/carlonicora/nextjs-jsonapi/commit/5be654810afda644d705e4485988648698f4a0f6))

### 🐛 Bug Fixes

* correct internationalisation ([7d97005](https://github.com/carlonicora/nextjs-jsonapi/commit/7d97005f44a9b7325041c8623fa51300cf9a09d5))

## [1.29.6](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.29.5...v1.29.6) (2026-01-14)

### 📦 Code Refactoring

* refactor toast system ([e86f97b](https://github.com/carlonicora/nextjs-jsonapi/commit/e86f97b117c6f707ee150a9367c5484dfa90c4c5))

## [1.29.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.29.4...v1.29.5) (2026-01-11)

### 🐛 Bug Fixes

* correct recurring notification loading ([4273477](https://github.com/carlonicora/nextjs-jsonapi/commit/4273477e5a27e2f4ee3fd31158e3339dfc999475))

## [1.29.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.29.3...v1.29.4) (2026-01-11)

### 🐛 Bug Fixes

* prevent concurrent pagination calls in useDataListRetriever ([4c8ecee](https://github.com/carlonicora/nextjs-jsonapi/commit/4c8ecee753193803a073ef96d1784c40a60c4180))

## [1.29.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.29.2...v1.29.3) (2026-01-10)

### 🐛 Bug Fixes

* correct internationalisation ([f45acdb](https://github.com/carlonicora/nextjs-jsonapi/commit/f45acdb4a395d22104712dae76ae2472d30f34b6))

## [1.29.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.29.1...v1.29.2) (2026-01-09)

### 🐛 Bug Fixes

* include response status in error messages for better debugging ([91d9054](https://github.com/carlonicora/nextjs-jsonapi/commit/91d9054cb2297f5da5775a08412ac4aae0c82a37))

### 📦 Code Refactoring

* replace crypto.randomUUID with uuid.v4 for ID generation ([76dbaac](https://github.com/carlonicora/nextjs-jsonapi/commit/76dbaac2129a0b619415bcc2c0d76e8492534eed))

## [1.29.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.29.0...v1.29.1) (2026-01-09)

### 💎 Styles

* correct padding ([4ab53e4](https://github.com/carlonicora/nextjs-jsonapi/commit/4ab53e4e648b517cf8c1b0bc91acece418abb37e))
* correct padding ([498c39f](https://github.com/carlonicora/nextjs-jsonapi/commit/498c39f94e34b6c0b2b09f257c23cd7ca74a5a0a))
* correct padding ([3a7142c](https://github.com/carlonicora/nextjs-jsonapi/commit/3a7142ccf2c820fb720bd81c6bdbd4fecd2a7adf))

## [1.29.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.28.0...v1.29.0) (2026-01-09)

### 🚀 Features

* add isActiveSubscription property to Company interface and implementation ([29d1d9c](https://github.com/carlonicora/nextjs-jsonapi/commit/29d1d9c3a41949c733600ffb0d746a5352e09d16))
* add subscription confirmation step ([60cb4b0](https://github.com/carlonicora/nextjs-jsonapi/commit/60cb4b0f831737b801a6d0d1ff3e0634583a5fe9))
* add subscription trial enforcement ([1615400](https://github.com/carlonicora/nextjs-jsonapi/commit/1615400e7d168004b06d7d7997d2085068895f4c))
* add token status cta buttons ([0609dcb](https://github.com/carlonicora/nextjs-jsonapi/commit/0609dcbd972e75db90f2e546ff78e72851dfa837))

### 🐛 Bug Fixes

* correct product and pricing sorting ([25d4c3d](https://github.com/carlonicora/nextjs-jsonapi/commit/25d4c3df55d8e9296febfba7f9f221083b1eff01))
* enhance FormSelect and PriceEditor components; enforce description requirement in ProductEditor ([ff4f299](https://github.com/carlonicora/nextjs-jsonapi/commit/ff4f2995018676eec2ca195d693e980646bdc86e))
* remove unused attributes from Auth createJsonApi method ([b961040](https://github.com/carlonicora/nextjs-jsonapi/commit/b961040c675c8d8752d25a86c3a972a28d9a892d))

### 📦 Code Refactoring

* add billing subscription wizard ([661b098](https://github.com/carlonicora/nextjs-jsonapi/commit/661b0980ac4fe5782c0fd05fbe33583f5e276774))
* update subscription pricing ui ([1e6d134](https://github.com/carlonicora/nextjs-jsonapi/commit/1e6d1345e25173c9d09c26d76a2c8cce47c80fa3))

## [1.28.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.27.0...v1.28.0) (2026-01-08)

### 🚀 Features

* add tokens to price ([f617bbf](https://github.com/carlonicora/nextjs-jsonapi/commit/f617bbfb7cb73d0ecc5765b70b9088ed1e1c7025))

## [1.27.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.26.0...v1.27.0) (2026-01-08)

### 🚀 Features

* add HeaderChildrenContext for customizable header content ([f5e1952](https://github.com/carlonicora/nextjs-jsonapi/commit/f5e1952fd7a3fc6829e35b1db1e77f02672f816c))

## [1.26.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.25.1...v1.26.0) (2026-01-08)

### 🚀 Features

* add token status indicator ([ea86dd4](https://github.com/carlonicora/nextjs-jsonapi/commit/ea86dd47c6f02ad5f12b0ce3505780aa3cecc435))
* listen for token update WebSocket events in CurrentUserContext ([a7253d1](https://github.com/carlonicora/nextjs-jsonapi/commit/a7253d1fb6994d6adf54696c96e504980e672e77))

### 🐛 Bug Fixes

* remove company license ([28d52ce](https://github.com/carlonicora/nextjs-jsonapi/commit/28d52ce2523a6bff116c3de40c34a962e3d8e374))

## [1.25.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.25.0...v1.25.1) (2026-01-07)

### 🐛 Bug Fixes

* implement OAuth client state management atoms ([009f313](https://github.com/carlonicora/nextjs-jsonapi/commit/009f313498d25c10fdf37d18ec70e8c9202c13e9))

## [1.25.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.24.3...v1.25.0) (2026-01-07)

### 🚀 Features

* add OAuth support ([e806952](https://github.com/carlonicora/nextjs-jsonapi/commit/e80695258d81d5bef0548a22ce8e7c835765bdc1))

## [1.24.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.24.2...v1.24.3) (2026-01-07)

### 📦 Code Refactoring

* add form components to use FormFieldWrapper for improved structure and consistency ([5a23048](https://github.com/carlonicora/nextjs-jsonapi/commit/5a23048e35dcbe994c9fcbe5016fcd9a993eee9e))
* replace FormContainerGeneric with FormFieldWrapper for improved component structure ([e092b54](https://github.com/carlonicora/nextjs-jsonapi/commit/e092b54e3a395ae84f80d3e46505b9f894c8fecc))

## [1.24.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.24.1...v1.24.2) (2026-01-07)

### 🐛 Bug Fixes

* add autoSaveId to ResizablePanelGroup for improved state management ([53d44b9](https://github.com/carlonicora/nextjs-jsonapi/commit/53d44b9a8d24332e3d672c7f1ba288d2a32e8045))
* correct tests ([251de17](https://github.com/carlonicora/nextjs-jsonapi/commit/251de1718a0217bc76039a81d62d96efa3ec757f))
* update Resizable components to use correct props and improve functionality ([78861d9](https://github.com/carlonicora/nextjs-jsonapi/commit/78861d983a88f6a0cbaa0536075f04c0f8852f03))

## [1.24.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.24.0...v1.24.1) (2026-01-07)

### ♻️ Chores

* update dependencies and improve Resizable components for better performance ([93d1dbf](https://github.com/carlonicora/nextjs-jsonapi/commit/93d1dbfc1617932f8941f8385287045842ce11d0))

## [1.24.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.23.0...v1.24.0) (2026-01-07)

### 🚀 Features

* add separate entry point for billing components to optimize loading ([ca0c500](https://github.com/carlonicora/nextjs-jsonapi/commit/ca0c50028e6cc25148b87fd454e926ac0ef670d3))

## [1.23.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.22.0...v1.23.0) (2026-01-05)

### 🚀 Features

* update PopoverTrigger usage in FormDate and FormDateTime components for improved rendering ([1dcd69f](https://github.com/carlonicora/nextjs-jsonapi/commit/1dcd69fe03a0aedbc540c7d5725b19c90f98278a))

## [1.22.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.21.0...v1.22.0) (2026-01-05)

### 🚀 Features

* add module support to ContentTitle component and update usages in details views ([b23995d](https://github.com/carlonicora/nextjs-jsonapi/commit/b23995d949b4988070d1c06558a5ec1982c99a0d))

## [1.21.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.20.0...v1.21.0) (2026-01-05)

### 🚀 Features

* enhance login form with conditional rendering for internal and Discord authentication ([4845ce0](https://github.com/carlonicora/nextjs-jsonapi/commit/4845ce00601f54c29d2bcb7b998fac5ad7120af2))

## [1.20.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.19.2...v1.20.0) (2026-01-04)

### 🚀 Features

* allow submodules generation ([853af9f](https://github.com/carlonicora/nextjs-jsonapi/commit/853af9f41d9515a47cedfc253800859ad1b3edca))

## [1.19.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.19.1...v1.19.2) (2026-01-04)

### 🐛 Bug Fixes

* rename parameter in rehydrate function for clarity ([bd29932](https://github.com/carlonicora/nextjs-jsonapi/commit/bd2993226a8e367fb4a95fa9f23fbe8402885a36))

## [1.19.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.19.0...v1.19.1) (2026-01-03)

### 🐛 Bug Fixes

* remove project templated from web module generation ([2889413](https://github.com/carlonicora/nextjs-jsonapi/commit/28894138f3691bc4a06fac38649bf640b30bbea5))

## [1.19.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.18.0...v1.19.0) (2026-01-03)

### 🚀 Features

* clear stale data before refreshing in useDataListRetriever ([2202d1e](https://github.com/carlonicora/nextjs-jsonapi/commit/2202d1eceeff0d69ab795c9baced5da000e37c68))

### 💎 Styles

* correct command item style ([2e010bc](https://github.com/carlonicora/nextjs-jsonapi/commit/2e010bc2b18bc9de1f32f64d1d288477fdabacc0))

## [1.18.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.17.0...v1.18.0) (2026-01-02)

### 🚀 Features

* centralised tests with vite ([fdd7a7c](https://github.com/carlonicora/nextjs-jsonapi/commit/fdd7a7c4912f43b8e2c6b62e6e11c1067ec267f0))
* update to new shadcn and base-ui ([b6a0867](https://github.com/carlonicora/nextjs-jsonapi/commit/b6a08677160825db424c64d59ed9f2b83d9bb88d))

## [1.17.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.16.0...v1.17.0) (2026-01-02)

### 🚀 Features

* add allowRegistration ([619eb2e](https://github.com/carlonicora/nextjs-jsonapi/commit/619eb2e434fee5b4d404e152dad1153d4a9ea5e9))
* add tests ([9d158f2](https://github.com/carlonicora/nextjs-jsonapi/commit/9d158f248939236d461e269f095d362dd06804e1))
* refactor authentication handling by moving Discord and internal auth logic to login module ([12b79cb](https://github.com/carlonicora/nextjs-jsonapi/commit/12b79cb6e1acb5565b47b2eb8ad5b96913de370f))
* refactor authentication handling by moving Discord and internal auth logic to login module ([d72b956](https://github.com/carlonicora/nextjs-jsonapi/commit/d72b9561c22142b70f36e1cc66895ceb5d19c213))

## [1.16.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.15.0...v1.16.0) (2026-01-02)

### 🚀 Features

* add description and features fields to stripe prices ([24f3eb6](https://github.com/carlonicora/nextjs-jsonapi/commit/24f3eb646e1c342b13c5198649b761a7f095b71f))
* add single billing entry point ([b456cd9](https://github.com/carlonicora/nextjs-jsonapi/commit/b456cd99623da87a7ff6ea168bc17015a5d19627))
* add stripe price archival and restore ([583ee56](https://github.com/carlonicora/nextjs-jsonapi/commit/583ee5600b8cdbbbca721c4c146d523c195113dc))
* add StripePaymentMethod module and related classes for payment processing ([0ffc460](https://github.com/carlonicora/nextjs-jsonapi/commit/0ffc46061c10f3c578826d01e63afaa4dd653ab8))
* add StripePaymentMethod module to bootstrapper template ([0326f64](https://github.com/carlonicora/nextjs-jsonapi/commit/0326f645435d0fe68a751ff4c93787d8f43eb5fe))
* add StripeProvider and integrate Stripe publishable key configuration ([1b3fa29](https://github.com/carlonicora/nextjs-jsonapi/commit/1b3fa29cc504813750cf6bbb96fad06e899442bb))
* add type annotations for onClick event in ContributorsList and UserAvatar components ([29f392d](https://github.com/carlonicora/nextjs-jsonapi/commit/29f392d0a4fe189764015250507d3bbc39bcb015))
* allow endpoint to accept string type in EndpointQuery ([66013d8](https://github.com/carlonicora/nextjs-jsonapi/commit/66013d81314ee03e138a98b181f4f84a466cdb2e))
* **billing:** add billing components, services, and interfaces ([5efb3e7](https://github.com/carlonicora/nextjs-jsonapi/commit/5efb3e708a7090113b3f533dc394e8d621062f76))
* enhance subscription and payment components with improved formatting and sync functionality ([8fc027b](https://github.com/carlonicora/nextjs-jsonapi/commit/8fc027bf20d11c9abb5fff762de185c217bac646))
* enhance subscription management with cancelation status and improved data handling ([8cd23ef](https://github.com/carlonicora/nextjs-jsonapi/commit/8cd23ef37efa0037f83ae87631e60299c24cbe2a))
* implement payment method checks and editor in subscription forms ([d82d625](https://github.com/carlonicora/nextjs-jsonapi/commit/d82d625de3a97bb3b75eca4f42a7dc0aabedcfe6))
* implement SCA-compliant payment confirmation flow for subscriptions ([0e29864](https://github.com/carlonicora/nextjs-jsonapi/commit/0e29864b0f67fea5a998cefa7dd91bfc6cd8c66e))
* refactor CompanyEditor and FormFeatures components for improved feature handling ([d31d438](https://github.com/carlonicora/nextjs-jsonapi/commit/d31d438afb59b3ba11217e2f75cccda07005d405))
* remove CompanyConfigurationEditor from CompanyProvider functions ([9f24981](https://github.com/carlonicora/nextjs-jsonapi/commit/9f2498104f4e70033110610447b7096612b126f1))
* remove isCore property from ModuleInterface and Module class ([e095a82](https://github.com/carlonicora/nextjs-jsonapi/commit/e095a8242b359e32f7aa69b12ac728256e78ca7a))
* rename isProduction to isCore in FeatureInterface and implementation ([87ee10e](https://github.com/carlonicora/nextjs-jsonapi/commit/87ee10e19bed0d74e50346fc5abdb8b870e7ae93))

### 🐛 Bug Fixes

* correct linting ([11ca437](https://github.com/carlonicora/nextjs-jsonapi/commit/11ca4377a18d5938f29af18aa06d71af55ff771c))
* correct linting ([d1fdce1](https://github.com/carlonicora/nextjs-jsonapi/commit/d1fdce1fa8f4f2ee7c6b62f2d1db71fef732e6bf))
* remove console logs ([d1769e2](https://github.com/carlonicora/nextjs-jsonapi/commit/d1769e231abb9fc9f24008e91b833aba47fa0221))

### 💎 Styles

* update product selector ([04eaee6](https://github.com/carlonicora/nextjs-jsonapi/commit/04eaee620e82a69e2c81d41c9b617728f3c3f9e0))

### 📦 Code Refactoring

* rename billing modules to stripe modules for clarity and consistency ([e3d4d45](https://github.com/carlonicora/nextjs-jsonapi/commit/e3d4d4506f9f1285444fcc9efec5479a6e6340ec))

## [1.15.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.14.0...v1.15.0) (2025-12-28)

### 🚀 Features

* enhance relationship handling in templates ([6faa1ef](https://github.com/carlonicora/nextjs-jsonapi/commit/6faa1ef0cef13320b32412af84d84213d865a128))

## [1.14.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.13.0...v1.14.0) (2025-12-27)

### 🚀 Features

* enhance notification handling with message and actionUrl support ([b24a8d5](https://github.com/carlonicora/nextjs-jsonapi/commit/b24a8d51b8ded1664a138933db5fd65d91effd84))

## [1.13.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.12.0...v1.13.0) (2025-12-27)

### 🚀 Features

* add InputOTP component and update exports in shadcnui ([3b2d99f](https://github.com/carlonicora/nextjs-jsonapi/commit/3b2d99f037afb58561ac360b44e74c0a3606477b))

### 🐛 Bug Fixes

* simplify error handling in AbstractService by removing response from error message ([c4c4064](https://github.com/carlonicora/nextjs-jsonapi/commit/c4c4064ba7181f81b13239e0f07d298cbf04105a))

## [1.12.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.11.0...v1.12.0) (2025-12-26)

### 🚀 Features

* add header to PageContentContainer ([c34030f](https://github.com/carlonicora/nextjs-jsonapi/commit/c34030f893d550bdb27f88b5bfcbcd0d20f47294))
* refactor ContentTitle layout for improved structure and readability ([03c3735](https://github.com/carlonicora/nextjs-jsonapi/commit/03c37350fe4950a5a0997b06a604e9ba6db55502))

## [1.11.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.10.0...v1.11.0) (2025-12-24)

### 🚀 Features

* enhance global state management in ModuleRegistry and bootstrapStore for HMR support ([647cb5e](https://github.com/carlonicora/nextjs-jsonapi/commit/647cb5e964f8ee42d43fee3f5703fd42585b0ddc))

## [1.10.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.9.1...v1.10.0) (2025-12-24)

### 🚀 Features

* enhance PageContentContainer for responsive layout and loading state ([f2d7a72](https://github.com/carlonicora/nextjs-jsonapi/commit/f2d7a72f01b44fe1d7e101669b1ff12bd2d18247))

## [1.9.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.9.0...v1.9.1) (2025-12-24)

### 🐛 Bug Fixes

* replace zlib with pako for gzip compression in AuthCookies and ServerSession ([a4f1de2](https://github.com/carlonicora/nextjs-jsonapi/commit/a4f1de22a62ab2215905dae1cefac1824c3d9a28))

## [1.9.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.8.1...v1.9.0) (2025-12-21)

### 🚀 Features

* implement bootstrapper registration and self-healing module loading ([a8f4f6f](https://github.com/carlonicora/nextjs-jsonapi/commit/a8f4f6faeaf51529ae7bdc707e051536da18e8e9))

## [1.8.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.8.0...v1.8.1) (2025-12-21)

### 🐛 Bug Fixes

* standardize module name casing in i18n keys and form schema generation ([680179d](https://github.com/carlonicora/nextjs-jsonapi/commit/680179d9f232f8a57db033e3fc021c9eb2bdb10f))

## [1.8.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.7.6...v1.8.0) (2025-12-21)

### 🚀 Features

* enhance relationship handling by adding support for edge properties and updating imports ([1aae701](https://github.com/carlonicora/nextjs-jsonapi/commit/1aae701a3300830e161c3cd3465210e12ad00489))

## [1.7.6](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.7.5...v1.7.6) (2025-12-20)

### 🐛 Bug Fixes

* reorder import statements and streamline code formatting in model template ([e96448c](https://github.com/carlonicora/nextjs-jsonapi/commit/e96448ce51970242a4e52a21aff8b4d7f8f9a839))

## [1.7.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.7.4...v1.7.5) (2025-12-20)

### 🐛 Bug Fixes

* extend useUrlRewriter parameters to include childId ([967a5ca](https://github.com/carlonicora/nextjs-jsonapi/commit/967a5caa386ff36c94676e74c14f92e7680a607f))

## [1.7.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.7.3...v1.7.4) (2025-12-20)

### 🐛 Bug Fixes

* update formatDate to accept locale parameter and use it for date formatting ([d7b4f64](https://github.com/carlonicora/nextjs-jsonapi/commit/d7b4f64599d35c3870207079ccc10adbff0b0da6))

## [1.7.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.7.2...v1.7.3) (2025-12-19)

### 🐛 Bug Fixes

* export DropzoneOptions type from react-dropzone ([01d8c87](https://github.com/carlonicora/nextjs-jsonapi/commit/01d8c87a4b5638218c4c08c47e29ff0ae6868388))

## [1.7.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.7.1...v1.7.2) (2025-12-16)

### 💎 Styles

* correct file structure ([0b582e3](https://github.com/carlonicora/nextjs-jsonapi/commit/0b582e31e0395bd403ab243f15b849d86f702883))

## [1.7.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.7.0...v1.7.1) (2025-12-16)

### 🐛 Bug Fixes

* update generate web module ([08e5104](https://github.com/carlonicora/nextjs-jsonapi/commit/08e5104892cb8ea39d8c9361d2484f563be39c79))

## [1.7.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.6.0...v1.7.0) (2025-12-15)

### 🚀 Features

* add service exports for various features ([ebb1ee3](https://github.com/carlonicora/nextjs-jsonapi/commit/ebb1ee3f3ea1a5d0290974f601b9382d04f8d706))

## [1.6.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.5.0...v1.6.0) (2025-12-15)

### 🚀 Features

* update complete structure to avoid client/server issues ([7ce60aa](https://github.com/carlonicora/nextjs-jsonapi/commit/7ce60aac67e1a97f1298fa81fd83d41e184ff785))

## [1.5.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.4.0...v1.5.0) (2025-12-15)

### 🚀 Features

* add discord flag ([38bda89](https://github.com/carlonicora/nextjs-jsonapi/commit/38bda8955465a685169dc9340e9a1aee843163f3))

## [1.4.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.3.1...v1.4.0) (2025-12-15)

### 🚀 Features

* add login definition ([5c2daeb](https://github.com/carlonicora/nextjs-jsonapi/commit/5c2daeb74464fb76a16e1d92686bbf32f2f98123))

## [1.3.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.3.0...v1.3.1) (2025-12-15)

### 🐛 Bug Fixes

* correct logo url ([7bba8fc](https://github.com/carlonicora/nextjs-jsonapi/commit/7bba8fcae3dfae03f905cc2b80f54808267930e9))

## [1.3.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.2.0...v1.3.0) (2025-12-15)

### 🚀 Features

* add cli generator ([f4e1078](https://github.com/carlonicora/nextjs-jsonapi/commit/f4e1078d0fa5af1af10342426f9d9100e8292c53))

## [1.2.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.1.1...v1.2.0) (2025-12-13)

### 🚀 Features

* add user module to exports ([164380f](https://github.com/carlonicora/nextjs-jsonapi/commit/164380f768420ec7334847895e669e0d257356ea))

## [1.1.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.1.0...v1.1.1) (2025-12-11)

### 🐛 Bug Fixes

* correct linting issues ([b95709e](https://github.com/carlonicora/nextjs-jsonapi/commit/b95709e3417d51ec398d8cff6697e996e80c2725))

## [1.1.0](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.0.6...v1.1.0) (2025-12-11)

### 🚀 Features

* add default icon to module ([a2162a3](https://github.com/carlonicora/nextjs-jsonapi/commit/a2162a32117459b98b330b666ec34bff99e95bab))
* add expertise cell to content table ([4656af4](https://github.com/carlonicora/nextjs-jsonapi/commit/4656af4e8dbe50e6647225c4b5066d6b6dc6f9a4))
* add findByModelName method to ModuleRegistry for direct model lookups ([98268de](https://github.com/carlonicora/nextjs-jsonapi/commit/98268dece84ba5db70ad3fde750e181a506763d9))

### 🐛 Bug Fixes

* remove app-specific code from content table ([549f040](https://github.com/carlonicora/nextjs-jsonapi/commit/549f040156b03e3c9bd54d6c809f2cd4dffafcd1))
* remove app-specific code from content table ([19dd3da](https://github.com/carlonicora/nextjs-jsonapi/commit/19dd3da040856c9273721dfbc1ca367e70f416dc))

### 📦 Code Refactoring

* move content components to nextjs-jsonapi ([1d0dcb8](https://github.com/carlonicora/nextjs-jsonapi/commit/1d0dcb817ea5f1b8e30f7bd3e58c9a8115a86593))

## [1.0.6](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.0.5...v1.0.6) (2025-12-11)

### 📚 Documentation

* add license ([ff4663b](https://github.com/carlonicora/nextjs-jsonapi/commit/ff4663b7aee286b4710ee35cc6fd3fc8dcb978a3))

## [1.0.5](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.0.4...v1.0.5) (2025-12-11)

### 📦 Code Refactoring

* move Auth components to nextjs-jsonapi ([8cc32da](https://github.com/carlonicora/nextjs-jsonapi/commit/8cc32da5c9bea0cc3f9a7a379b1ed89c9cc440f7))
* move CommonContext to nextjs-jsonapi ([00438c3](https://github.com/carlonicora/nextjs-jsonapi/commit/00438c34c12d485ec366ded2eb56aa8a80b56f98))
* move FeatureForm to nextjs-jsonapi ([0fd3777](https://github.com/carlonicora/nextjs-jsonapi/commit/0fd3777d0f41cc86cec31a9e0c9ae7303536fd11))
* move notification components to nextjs-jsonapi ([a8bfed8](https://github.com/carlonicora/nextjs-jsonapi/commit/a8bfed8a1830cb47cc5ea7e61fef40485c559087))
* move page tracker to nextjs-jsonapi ([f3a05c8](https://github.com/carlonicora/nextjs-jsonapi/commit/f3a05c84b011a3ccb4939700929e4022117e00a2))
* move Role components to nextjs-jsonapi ([8ebdaca](https://github.com/carlonicora/nextjs-jsonapi/commit/8ebdaca06a2ccc6746bce72098a0bb2ba7d0a48a))
* move ServerSession to nextjs-jsonapi ([c5154d0](https://github.com/carlonicora/nextjs-jsonapi/commit/c5154d0039a8c6b57bf49562e881ef8c8a22f20f))
* move SocketContext to nextjs-jsonapi ([a86c988](https://github.com/carlonicora/nextjs-jsonapi/commit/a86c98834eb85595d88d52442b6dfe3947760d1f))
* move user and company components to nextjs-jsonapi ([82e6456](https://github.com/carlonicora/nextjs-jsonapi/commit/82e64560cc14d68c3fb21ae19cc11173277e369a))
* reorganised modules ([d188c32](https://github.com/carlonicora/nextjs-jsonapi/commit/d188c32ddaa6c98971ee0d8dc38da3bbb47e467f))

## [1.0.4](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.0.3...v1.0.4) (2025-12-10)

### 🐛 Bug Fixes

* include src directory in npm package for Tailwind CSS scanning ([501cdee](https://github.com/carlonicora/nextjs-jsonapi/commit/501cdee47ab2ca72a13357d1595f3c4ea52b9e7b))

## [1.0.3](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.0.2...v1.0.3) (2025-12-10)

### 🐛 Bug Fixes

* upgrade npm to 11.5+ for OIDC trusted publishing ([6060f2c](https://github.com/carlonicora/nextjs-jsonapi/commit/6060f2ce5c70d7481e2e645a35af97da50488bb1))

## [1.0.2](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.0.1...v1.0.2) (2025-12-10)

### 🐛 Bug Fixes

* add NPM_CONFIG_PROVENANCE env var for OIDC ([10c0928](https://github.com/carlonicora/nextjs-jsonapi/commit/10c0928058bd945fc05ec1b35c04f676849cb55d))

## [1.0.1](https://github.com/carlonicora/nextjs-jsonapi/compare/v1.0.0...v1.0.1) (2025-12-10)

### 🐛 Bug Fixes

* enable provenance for npm OIDC publishing ([a5373f0](https://github.com/carlonicora/nextjs-jsonapi/commit/a5373f0bc9b003fc1893c1c55bc16e1abf1be4da))

## 1.0.0 (2025-12-09)

### 🚀 Features

* add CI/CD for npm publishing ([404e3c3](https://github.com/carlonicora/nextjs-jsonapi/commit/404e3c3e48f44c373fb003c9ac41bb8d228dc170))
* add CI/CD for npm publishing ([dfe1100](https://github.com/carlonicora/nextjs-jsonapi/commit/dfe1100aae5f1cf48d518058c8bf6b8831916e5b))
* add company configurations ([17f8eb6](https://github.com/carlonicora/nextjs-jsonapi/commit/17f8eb657e1d1d888ae7008666613b8ffec9b633))
* add components and utility functions ([a19c14a](https://github.com/carlonicora/nextjs-jsonapi/commit/a19c14aec8c4bf6256f3d1a584ace5f11a3e7228))
* add ESLint and Prettier configuration files with necessary dependencies ([8a63190](https://github.com/carlonicora/nextjs-jsonapi/commit/8a6319035f54dba3b0f8b049c8b903bcc0a35670))
* add hooks functions ([95279d1](https://github.com/carlonicora/nextjs-jsonapi/commit/95279d156a3c84e3487e66edbe02f45f01296c69))
* add module bootstrapping ([89a1da7](https://github.com/carlonicora/nextjs-jsonapi/commit/89a1da70828e57b7e46680d7c2ea0b4df52c7898))
* add next-intl support and new resizable components ([cc846ae](https://github.com/carlonicora/nextjs-jsonapi/commit/cc846aeeba4f58d1d0b18e65c34d266e86aadf42))
* add permissions module with rehydration and permission checks ([ff933e3](https://github.com/carlonicora/nextjs-jsonapi/commit/ff933e3ae98e468e63e32b8189e309ffb1895569))
* add README ([9f447bf](https://github.com/carlonicora/nextjs-jsonapi/commit/9f447bf811f1f5569696de44503e70d814bbeb74))
* add shadcnui components ([f614db0](https://github.com/carlonicora/nextjs-jsonapi/commit/f614db005ddb6fc14a06d2f5bd970b653518e37c))
* initial package setup with JSON:API client utilities ([c08b8f9](https://github.com/carlonicora/nextjs-jsonapi/commit/c08b8f911afdf2f2123ae1a0c7d9b547b2694cb5))

### 🐛 Bug Fixes

* add semantic-release deps and fix CI ([4c00010](https://github.com/carlonicora/nextjs-jsonapi/commit/4c00010a70a2f2dc7552b764d6def8af70806734))
* correct default language ([c7a9a6b](https://github.com/carlonicora/nextjs-jsonapi/commit/c7a9a6baea902caf12d4b4c0397f01daf789cbb3))
* correct module retrieval ([ececb78](https://github.com/carlonicora/nextjs-jsonapi/commit/ececb786a8173541b40554c8556f99a518d0ec84))
* correct page container UX ([f5def20](https://github.com/carlonicora/nextjs-jsonapi/commit/f5def209c1f209d9b55498bc8187c508be5fffbc))
* remove unused params ([78d9667](https://github.com/carlonicora/nextjs-jsonapi/commit/78d96676406f52fad86a13951126b5a9db34d652))
* rename S3.ts to s3.ts for case-sensitive filesystems ([54f8e38](https://github.com/carlonicora/nextjs-jsonapi/commit/54f8e3814d5e160daf735cbd611da24a6255e7a9))
* simplify error handling in fetch functions and remove unused parameters ([09c5f08](https://github.com/carlonicora/nextjs-jsonapi/commit/09c5f08574b36ee96be1e1c4c25f5fda184c1ae0))

### 📚 Documentation

* update documentation ([9533615](https://github.com/carlonicora/nextjs-jsonapi/commit/95336152ff77c205d9f32ce6369b57f34a407138))

### 📦 Code Refactoring

* move AllowedUsersDetails to nextjs-jsonapi ([fe2ebd6](https://github.com/carlonicora/nextjs-jsonapi/commit/fe2ebd69baba469067a1a858f2978d4d412550d4))
* move AllowedUsersDetails to nextjs-jsonapi ([419ad4d](https://github.com/carlonicora/nextjs-jsonapi/commit/419ad4dc293e8a8a244aefaeec549de91f240ab6))
* move blocknotejs to nextjs-jsonapi ([3eb940e](https://github.com/carlonicora/nextjs-jsonapi/commit/3eb940edbe1bbdc607849f0ef8ff6496f4b0211a))
* move common components in nextjs-jsonapi ([1af2d8f](https://github.com/carlonicora/nextjs-jsonapi/commit/1af2d8f9a51e13798f41977b78bf77d07a5dc3e8))
* move common forms to nextjs-jsonapi ([86c367f](https://github.com/carlonicora/nextjs-jsonapi/commit/86c367fe9e391768135e075fd8cfe50eb5137e14))
* move CommonAssociation to nextjs-jsonapi ([ca2d9a7](https://github.com/carlonicora/nextjs-jsonapi/commit/ca2d9a7e78395b6d456f5b66e9f8570a6d63b61d))
* move ContentTitle to nextjs-jsonapi ([92006fa](https://github.com/carlonicora/nextjs-jsonapi/commit/92006fa83aacce652989a4743ae92d68d94a5416))
* move ContributorsList to nextjs-jsonapi ([6586691](https://github.com/carlonicora/nextjs-jsonapi/commit/6586691719fdffd7cc689d707afe59a53e499935))
* move current user context in nextjs-jsonapi ([a1d1d4c](https://github.com/carlonicora/nextjs-jsonapi/commit/a1d1d4cd037ec2d3ad29a726c47f236e88f13f82))
* move d3 to nextjs-jsonapi ([588db56](https://github.com/carlonicora/nextjs-jsonapi/commit/588db56262fc7b82940ec138fa5dbe868b431db4))
* move ErrorDetails to nextjs-jsonapi ([b466259](https://github.com/carlonicora/nextjs-jsonapi/commit/b466259bfc540b2fae2bb986abbb03d3581e6dbf))
* move foundation data to nextjs-jsonapi ([3f5fedb](https://github.com/carlonicora/nextjs-jsonapi/commit/3f5fedbe7953cdafe61ccc4f7d8e346675d89965))
* move ReactMarkdownContainer to nextjs-jsonapi ([f0d3498](https://github.com/carlonicora/nextjs-jsonapi/commit/f0d349875b94f47272fc3289ac2433f622830d43))
* move recent pages to nextjs-jsonapi ([cd67803](https://github.com/carlonicora/nextjs-jsonapi/commit/cd678036aeab2fd0b87a039a89f794259a168902))
* move table structure to nextjs-jsonapi ([1c6f37e](https://github.com/carlonicora/nextjs-jsonapi/commit/1c6f37e607c9dd666a52764dba65a7bba24dbf17))
* move TabsContainer to nextjs-jsonapi ([b10678c](https://github.com/carlonicora/nextjs-jsonapi/commit/b10678cc04d6f1de05aff4a357b117e0ca550d80))
* move UserAvatar to nextjs-jsonapi ([f58b429](https://github.com/carlonicora/nextjs-jsonapi/commit/f58b429252acdab102842e46ce89271d5461d374))
* remove i18n module and related dependencies ([a99e2f5](https://github.com/carlonicora/nextjs-jsonapi/commit/a99e2f5f855e2ba192eebf9f70f190fb9799910c))

# Changelog

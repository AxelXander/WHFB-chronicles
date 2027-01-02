/* ============================================================================
 * Project: Chronicles of the Old World (WHFB Chronicles)
 * Author: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * All rights to the UI, map compilation, and source code belong to the author.
 * ============================================================================ */
const I18N_DICT = {
    ru: {
        pageTitle: 'Хроники WHFB',
        headerTitle: 'Летопись Старого Света',
        menuToggleTitle: 'Свернуть / развернуть меню',
        langSwitchTitle: 'Switch language to English',
        secEra: '1. Активная эпоха',
        btnNewEra: '+ Новая',
        eraSearchPh: 'Поиск эпохи...',
        lblEraYear: 'Время / период эпохи',
        eraYearPh: 'Напр.: 2502-2519 ИК',
        lblWikiLink: 'Ссылка на статью (Fandom / Lexicanum)',
        wikiArticleTitle: 'Открыть статью на Wiki',
        btnResetFilters: 'Сброс фильтров',
        btnEditShort: 'Редактировать',
        btnClose: 'Закрыть',
        helpBtnTitle: 'Справка и управление',
        btnHelpShort: 'Справка',
        btnLangShort: 'Язык: RU',
        helpModalTitle: 'Управление и подсказки',
        helpPanDesk: 'Перемещение и масштаб карты',
        helpPanDeskKey: 'ПКМ / Колесо',
        helpToolsDesk: 'Переключение инструментов',
        helpToolsDeskKey: 'Клавиши 1–4',
        helpMenuDesk: 'Свернуть / развернуть меню',
        helpMenuDeskKey: 'Пробел',
        helpUndoDesk: 'Отмена / Возврат действия',
        helpUndoDeskKey: 'Ctrl+Z / Ctrl+Shift+Z',
        helpDragDesk: 'Перенос флажка или подписи региона',
        helpDragDeskKey: 'Удержание ЛКМ',
        helpErasDesk: 'Порядок эпох и таймлайн',
        helpErasDeskKey: 'Ползунок / ⋮⋮',
        helpSecMap: 'Карта',
        helpSecTools: 'Инструменты и эпохи',
        helpSecSearch: 'Поиск и фильтры',
        helpSecData: 'Данные и ссылки',
        helpPaint: 'Заливка провинций выбранной фракцией',
        helpPaintKey: 'ЛКМ или протяжка мышью',
        helpPaintMobKey: 'Палец по карте',
        helpSearchGlobal: 'Поиск по всей карте: эпохи, фракции, регионы, флажки',
        helpSearchGlobalKey: 'Enter — открыть, Esc — очистить',
        helpSearchGlobalKeyMob: 'Строка поиска в левом меню',
        helpUndoMobKey: 'Кнопки ↶ ↷ сверху справа',
        filterCycleTitle: 'Фильтр по циклу',
        filterStatusTitle: 'Фильтр по статусу',
        pickTitle: 'Выбор',
        helpSearchBottom: 'Поиск по книге, циклу или персонажу',
        helpSearchBottomKey: 'Enter / Esc',
        helpFilters: 'Фильтры по статусу чтения и эпохе',
        helpFiltersKey: 'Раздел «Флажки и хроника»',
        helpFiles: 'Загрузка и бэкап файла настроек (JSON)',
        helpFilesKey: 'Раздел «Данные и карта»',
        helpDemo: 'Пример карты с эпохами, фракциями и флажками',
        helpDemoKey: 'Кнопка «Посмотреть пример»',
        helpDeepLink: 'Ссылка на текущий вид карты',
        helpDeepLinkKey: 'Копируется из адресной строки',
        helpPanMob: 'Движение и масштаб карты',
        helpPanMobKey: '1 / 2 пальца',
        helpStickMob: 'Движение карты при заливке',
        helpStickMobKey: 'Нижний стик',
        helpDragMob: 'Перенос флажка или подписи региона',
        helpDragMobKey: 'Удержание пальцем',
        facTerritoryStat: 'Владения в эпохе: {count} пров. ({pct}%)',
        facTerritoryAll: 'Выберите конкретную эпоху для подсчёта владений',
        btnAddEraTitle: 'Добавить эпоху',
        btnEditEraTitle: 'Переименовать эпоху',
        btnDelEraTitle: 'Удалить эпоху',
        allErasOption: '🌐 Все эпохи (обзор)',
        secToolsDesktop: '2. Инструменты (1–4)',
        secToolsMobile: '2. Инструменты',
        btnUndoTitle: 'Отменить (Ctrl + Z)',
        btnRedoTitle: 'Вернуть (Ctrl + Shift + Z)',
        modeView: '🖐 Обзор',
        modeViewTitle: 'Обзор: тяните карту мышью',
        modePin: '🚩 Флажок',
        modePinTitle: 'Поставить флажок на карте',
        modeFill: '🎨 Заливка',
        modeFillTitle: 'Заливка регионов цветом',
        modeLabel: '📝 Регион',
        headerSubtitle: 'Трекер чтения Warhammer Fantasy',
        helpIntro: 'Отмечайте на карте события и персонажей и ведите список книг: прочитано / читаю / в планах.',
        lblPinCycle: 'Цикл',
        filterCycleAll: 'Все циклы',
        btnLibrary: 'Библиотека книг',
        libraryTitle: 'Библиотека книг',
        libraryHint: 'Отметьте книги, которые хотите видеть в подсказках полей «Книга» и «Цикл».',
        librarySearchPh: 'Поиск книги или цикла...',
        librarySelectAll: 'Выбрать весь список',
        libraryClear: 'Снять всё',
        libraryImport: 'Импорт JSON',
        libraryAddNamePh: 'Название книги',
        libraryAddCyclePh: 'Цикл',
        libraryAddBtn: 'Добавить',
        librarySelected: 'Выбрано книг',
        libraryCustomTitle: 'Свои книги',
        libraryEmpty: 'Ничего не найдено',
        librarySourcePrefix: 'Список книг по данным',
        librarySourceLink: '«Лаборатории Фантастики»',
        bookTypePick: 'Выберите из списка',
        headerTitleShort: 'Хроники WHFB',
        libraryDeleteChecked: 'Удалить',
        libraryDeleteConfirm: 'Удалить отмеченные книги? Они исчезнут из списка и из подсказок.',
        libraryNothingChecked: 'Ни одна книга не отмечена',
        toastLibrarySaved: 'Библиотека сохранена',
        toastLibraryDeleted: 'Отмеченные книги удалены',
        libRenameTitle: 'Редактировать книгу',
        libRenamePrompt: 'Новое название книги',
        toastBookRenamed: 'Книга переименована:',
        bookEditTitleNew: 'Новая книга',
        bookEditTitleEdit: 'Книга',
        lblBookName: 'Название книги',
        lblBookAuthor: 'Автор',
        lblBookYear: 'Год',
        lblBookType: 'Тип',
        libraryAddBook: '＋ Добавить книгу в этот список',
        libAddBookTitle: 'Добавить книгу в этот цикл',
        toastEnterBookName: 'Введите название книги',
        toastBookSaved: 'Книга сохранена',
        toastBookDeleted: 'Книга удалена',
        lblEraCopyFrom: 'Скопировать заливку из эпохи',
        btnEraCopy: 'Скопировать',
        toastEraCopyNoSource: 'Выберите эпоху-источник',
        toastEraCopyEmpty: 'В выбранной эпохе нет заливки',
        toastEraCopyPending: 'Заливка «{from}» перейдёт в новую эпоху',
        eraCopyNoOther: 'Других эпох нет',
        tipEraCopy: 'Перенести заливку выбранной эпохи в эту',
        headerSubtitleShort: 'Трекер чтения',
        tipResetFilters: 'Сбросить поиск, фильтры и выбранные фракцию с эпохой',
        tipFillAdd: 'Заливать выбранные регионы цветом фракции',
        tipFillRemove: 'Убирать заливку с регионов',
        tipNewFaction: 'Создать фракцию: название, цвет, ссылка на Wiki',
        tipLibrary: 'Выбрать книги для подсказок в карточке флажка',
        tipSaveJson: 'Сохранить все данные карты в файл',
        tipClearPaint: 'Очистить заливку текущей эпохи',
        confirmCopyEra: 'Заменить заливку эпохи «{to}» заливкой из «{from}»?',
        toastEraCopied: 'Заливка скопирована',
        toastCycleReset: 'В этой эпохе нет отмеченных книг выбранного цикла — фильтр сброшен',
        toastLibraryImported: 'Добавлено книг:',
        toastLibraryImportFail: 'Не удалось прочитать файл библиотеки',
        lblEraOne: 'Эпоха',
        emptyPinsHint: 'Пока пусто. Добавьте первое событие или книгу.',
        unsavedTitle: 'Сохранить изменения?',
        unsavedText: 'В карточке есть несохранённые изменения.',
        unsavedLibraryText: 'В библиотеке есть несохранённые отметки книг.',
        btnDontSave: 'Не сохранять',

        modeLabelTitle: 'Подпись региона',
        fillAdd: 'Добавить',
        fillRemove: 'Убрать',
        fillHintDesktop: 'Кликните или проведите с зажатой ЛКМ по регионам',
        fillHintMobile: 'Нажмите или проведите пальцем по регионам',
        secFactions: '3. Фракции',
        btnNewFaction: '+ Новая',
        factionSearchPh: 'Поиск фракции...',
        dimOthersLabel: 'Приглушать другие фракции',
        secPins: '4. Флажки и хроника',
        statRead: 'Прочитано',
        statReading: 'Читаю',
        statPlan: 'В планах',
        pinSearchPh: 'Поиск по книге, циклу или персонажу...',
        filterAll: 'Все статусы чтения',
        filterRead: '✔ Прочитано',
        filterReading: '📖 Читаю',
        filterPlan: '⏳ В планах',
        toggleLabelsLabel: 'Показывать названия регионов',
        secData: '5. Данные и карта',
        btnLoadJson: '📥 Загрузить файл настроек',
        btnLoadJsonTitle: 'Загрузить сохранённый файл настроек из другой папки',
        btnSaveJson: '💾 Скачать файл настроек (бэкап)',
        btnLoadDemo: '🎬 Посмотреть пример',
        btnLoadDemoTitle: 'Загрузить пример карты: эпохи, фракции, флажки и заливка',
        confirmLoadDemo:
            'Загрузить пример карты? Текущие эпохи, фракции, флажки и заливка будут заменены. Вернуть прежние данные можно кнопкой «Отменить» (Ctrl+Z).',
        secSearch: 'Поиск по всей карте',
        secSearchMob: 'Поиск по карте',
        globalSearchPh: 'Эпоха, фракция, регион или флажок...',
        globalSearchPhMob: 'Фракция, регион, флажок...',
        clearSearchLabel: 'Очистить поиск',
        searchGroupEras: 'Эпохи',
        searchGroupFactions: 'Фракции',
        searchGroupLabels: 'Названия',
        searchGroupPins: 'Флажки',
        searchNothingFound: 'Ничего не найдено',
        btnClearPaint: '🧹 Сброс заливки эпохи',
        footerTitle: 'Летопись Старого Света',
        footerDisclaimer: 'Неофициальный фанатский проект.',
        footerCopyright: 'Warhammer Fantasy © Games Workshop.',
        statusDesktop: 'ПКМ или колесо — двигать карту, клавиши 1–4 — инструменты',
        statusMobView: '1 палец — двигать карту, 2 пальца — масштаб',
        statusMobTool: 'Стик — двигать карту, удержание — перенос метки',
        mapNotFound: 'Файл карты не найден',
        // Модальные окна
        modalPinTitleNew: 'Новый флажок',
        modalPinTitleEdit: 'Карточка события',
        lblPinName: 'Имя персонажа или название события',
        lblPinFaction: 'Фракция',
        lblPinBook: 'Книга',
        lblPinEras: 'Эпохи',
        lblPinStatus: 'Статус',
        lblPinNotes: 'Заметки',
        modalFacTitleNew: 'Новая фракция',
        modalFacTitleEdit: 'Редактировать фракцию',
        lblFacName: 'Название фракции',
        lblFacColor: 'Цвет на карте',
        modalEraTitleNew: 'Новая эпоха',
        modalEraTitleEdit: 'Переименовать эпоху',
        lblEraName: 'Название эпохи',
        modalLabelTitleNew: 'Новый регион',
        modalLabelTitleEdit: 'Название региона',
        lblLabelText: 'Название региона',
        lblLabelSize: 'Размер шрифта (px)',
        modalConfirmTitle: 'Подтверждение',
        btnDelete: 'Удалить',
        btnCancel: 'Отмена',
        btnSave: 'Сохранить',
        btnConfirm: 'Подтвердить',
        // Уведомления (toasts) и диалоги
        toastLastEra: 'Нельзя удалить последнюю эпоху',
        confirmDelEra: 'Удалить эпоху «{name}» и её заливку?',
        toastEraDeleted: 'Эпоха удалена',
        toastSelectEraForFill: 'Выберите конкретную эпоху для заливки',
        toastSelectFacMob: 'Выберите фракцию в меню (☰)',
        toastSelectFacDesk: 'Выберите фракцию в списке слева',
        toastFacUpdated: 'Фракция обновлена',
        toastFacAdded: 'Фракция добавлена',
        toastLastFac: 'Нельзя удалить последнюю фракцию',
        confirmDelFac: 'Удалить фракцию «{name}» и стереть её заливку со всех эпох?',
        toastFacDeleted: 'Фракция удалена',
        toastDragPin: 'Перетащите флажок в нужное место',
        toastDragLabel: 'Перетащите подпись региона в нужное место',
        toastPinPosSaved: 'Позиция флажка сохранена',
        toastLabelPosSaved: 'Позиция подписи региона сохранена',
        confirmClearPaint: 'Очистить заливку текущей эпохи?',
        toastPaintCleared: 'Заливка текущей эпохи очищена',
        toastEnterPinName: 'Введите имя персонажа или события',
        toastEnterEraName: 'Введите название эпохи',
        toastStorageFull: 'Память браузера переполнена, сделайте экспорт JSON!',
        toastSelectOneEra: 'Выберите хотя бы одну эпоху',
        toastPinUpdated: 'Флажок обновлён',
        toastPinAdded: 'Флажок добавлен',
        confirmDelPin: 'Удалить этот флажок?',
        toastPinDeleted: 'Флажок удалён',
        toastEnterLabel: 'Введите название региона',
        toastLabelUpdated: 'Подпись региона обновлена',
        toastLabelAdded: 'Подпись региона добавлена',
        confirmDelLabel: 'Удалить это название региона?',
        toastLabelDeleted: 'Подпись региона удалена',
        toastJsonLoaded: 'Файл настроек загружен',
        toastJsonError: 'Ошибка при чтении файла',
        toastNewerSchema: 'Файл создан в более новой версии программы!',
        toastPartialImport: 'Файл неполный: в нём только активная эпоха. Закраска остальных эпох сохранена локально.',
        toastAutoSaveOk: 'Данные сохранены в браузере. Для переноса на другое устройство — «Скачать файл настроек (бэкап)».',
        toastAutoSaveExe:
            'Запустите программу через «Летопись Старого Света.exe», чтобы включить автосохранение в файл.',
        toastUndone: 'Действие отменено',
        toastRedone: 'Действие возвращено',
        editBtnTitle: 'Редактировать',
        findPinTitle: 'Найти на карте',
        joyTitle: 'Джойстик перемещения карты',
        zoomInTitle: 'Приблизить',
        zoomOutTitle: 'Отдалить',
        undoTitleMob: 'Отменить',
        redoTitleMob: 'Вернуть',
    },
    en: {
        pageTitle: 'WHFB Chronicles',
        headerTitle: 'Chronicles of the Old World',
        menuToggleTitle: 'Collapse / expand menu',
        langSwitchTitle: 'Переключить язык на русский',
        secEra: '1. Active Era',
        btnNewEra: '+ New',
        eraSearchPh: 'Search era...',
        lblEraYear: 'Era time / period',
        eraYearPh: 'e.g. 2502-2519 IC',
        lblWikiLink: 'Wiki article link (Fandom / Lexicanum)',
        wikiArticleTitle: 'Open Wiki article',
        btnResetFilters: 'Reset filters',
        btnEditShort: 'Edit',
        btnClose: 'Close',
        helpBtnTitle: 'Help & Controls',
        btnHelpShort: 'Help',
        btnLangShort: 'Lang: EN',
        helpModalTitle: 'Controls & Shortcuts',
        helpPanDesk: 'Pan & zoom map',
        helpPanDeskKey: 'RMB / Wheel',
        helpToolsDesk: 'Switch active tool',
        helpToolsDeskKey: 'Keys 1–4',
        helpMenuDesk: 'Collapse / expand sidebar',
        helpMenuDeskKey: 'Space',
        helpUndoDesk: 'Undo / Redo action',
        helpUndoDeskKey: 'Ctrl+Z / Ctrl+Shift+Z',
        helpDragDesk: 'Move pin or region label',
        helpDragDeskKey: 'Hold LMB',
        helpErasDesk: 'Era timeline & ordering',
        helpErasDeskKey: 'Slider / ⋮⋮',
        helpSecMap: 'Map',
        helpSecTools: 'Tools & eras',
        helpSecSearch: 'Search & filters',
        helpSecData: 'Data & links',
        helpPaint: 'Paint provinces with the selected faction',
        helpPaintKey: 'LMB or drag',
        helpPaintMobKey: 'Drag on the map',
        helpSearchGlobal: 'Map-wide search: eras, factions, regions, pins',
        helpSearchGlobalKey: 'Enter — open, Esc — clear',
        helpSearchGlobalKeyMob: 'Search field in the side menu',
        helpUndoMobKey: '↶ / ↷ buttons at the top right',
        filterCycleTitle: 'Filter by cycle',
        filterStatusTitle: 'Filter by reading status',
        pickTitle: 'Choose',
        helpSearchBottom: 'Search by book, series or character',
        helpSearchBottomKey: 'Enter / Esc',
        helpFilters: 'Filters by reading status and era',
        helpFiltersKey: '“Pins & Chronicle” section',
        helpFiles: 'Load and back up a settings file (JSON)',
        helpFilesKey: '“Data & map” section',
        helpDemo: 'Demo map with eras, factions and pins',
        helpDemoKey: '“View example” button',
        helpDeepLink: 'Link to the current map view',
        helpDeepLinkKey: 'Copied from the address bar',
        helpPanMob: 'Pan & zoom map',
        helpPanMobKey: '1 / 2 fingers',
        helpStickMob: 'Pan map while painting',
        helpStickMobKey: 'Bottom stick',
        helpDragMob: 'Move pin or region label',
        helpDragMobKey: 'Touch & hold',
        facTerritoryStat: 'Territories in era: {count} prov. ({pct}%)',
        facTerritoryAll: 'Select a specific era to count territories',
        btnAddEraTitle: 'Add era',
        btnEditEraTitle: 'Rename era',
        btnDelEraTitle: 'Delete era',
        allErasOption: '🌐 All Eras (Overview)',
        secToolsDesktop: '2. Tools (1–4)',
        secToolsMobile: '2. Tools',
        btnUndoTitle: 'Undo (Ctrl + Z)',
        btnRedoTitle: 'Redo (Ctrl + Shift + Z)',
        modeView: '🖐 Pan',
        modeViewTitle: 'Overview: drag the map with the mouse',
        modePin: '🚩 Pin',
        modePinTitle: 'Place a pin on the map',
        modeFill: '🎨 Paint',
        modeFillTitle: 'Paint regions with color',
        modeLabel: '📝 Region',
        headerSubtitle: 'Reading tracker for Warhammer Fantasy',
        helpIntro: 'Mark events and characters on the map and keep your reading list: read / reading / planned.',
        lblPinCycle: 'Series',
        filterCycleAll: 'All series',
        btnLibrary: 'Book library',
        libraryTitle: 'Book library',
        libraryHint: 'Tick the books you want to see as suggestions in the Book and Series fields.',
        librarySearchPh: 'Search a book or series...',
        librarySelectAll: 'Select the whole list',
        libraryClear: 'Clear all',
        libraryImport: 'Import JSON',
        libraryAddNamePh: 'Book title',
        libraryAddCyclePh: 'Series',
        libraryAddBtn: 'Add',
        librarySelected: 'Books selected',
        libraryCustomTitle: 'Custom books',
        libraryEmpty: 'Nothing found',
        librarySourcePrefix: 'Book list based on data from',
        librarySourceLink: 'Fantlab',
        bookTypePick: 'Pick from the list',
        headerTitleShort: 'WHFB Chronicles',
        libraryDeleteChecked: 'Delete',
        libraryDeleteConfirm: 'Delete the selected books? They will disappear from the list and from the suggestions.',
        libraryNothingChecked: 'No books are selected',
        toastLibrarySaved: 'Library saved',
        toastLibraryDeleted: 'Selected books removed',
        libRenameTitle: 'Edit the book',
        libRenamePrompt: 'New book title',
        toastBookRenamed: 'Book renamed:',
        bookEditTitleNew: 'New book',
        bookEditTitleEdit: 'Book',
        lblBookName: 'Book title',
        lblBookAuthor: 'Author',
        lblBookYear: 'Year',
        lblBookType: 'Type',
        libraryAddBook: '＋ Add book to this list',
        libAddBookTitle: 'Add a book to this series',
        toastEnterBookName: 'Enter a book title',
        toastBookSaved: 'Book saved',
        toastBookDeleted: 'Book removed',
        lblEraCopyFrom: 'Copy paint from era',
        btnEraCopy: 'Copy',
        toastEraCopyNoSource: 'Choose a source era',
        toastEraCopyEmpty: 'The selected era has no paint',
        toastEraCopyPending: 'The paint of “{from}” will move into the new era',
        eraCopyNoOther: 'No other eras',
        tipEraCopy: 'Move the paint of the chosen era into this one',
        headerSubtitleShort: 'Reading tracker',
        tipResetFilters: 'Reset search, filters, selected faction and era',
        tipFillAdd: 'Paint the selected regions in the faction colour',
        tipFillRemove: 'Remove paint from regions',
        tipNewFaction: 'Create a faction: name, colour, wiki link',
        tipLibrary: 'Choose books for the pin card suggestions',
        tipSaveJson: 'Save all map data to a file',
        tipClearPaint: 'Clear the paint of the current era',
        confirmCopyEra: 'Replace the paint of “{to}” with the paint from “{from}”?',
        toastEraCopied: 'Paint copied',
        toastCycleReset: 'No books of the selected series are marked in this era — filter cleared',
        toastLibraryImported: 'Books added:',
        toastLibraryImportFail: 'Could not read the library file',
        lblEraOne: 'Era',
        emptyPinsHint: 'Nothing yet. Add your first event or book.',
        unsavedTitle: 'Save changes?',
        unsavedText: 'This card has unsaved changes.',
        unsavedLibraryText: 'The library has unsaved book marks.',
        btnDontSave: "Don't save",

        modeLabelTitle: 'Region label',
        fillAdd: 'Add',
        fillRemove: 'Erase',
        fillHintDesktop: 'Click or drag with LMB across regions',
        fillHintMobile: 'Tap or drag your finger across regions',
        secFactions: '3. Factions',
        btnNewFaction: '+ New',
        factionSearchPh: 'Search faction...',
        dimOthersLabel: 'Dim other factions',
        secPins: '4. Pins & Chronicle',
        statRead: 'Read',
        statReading: 'Reading',
        statPlan: 'Planned',
        pinSearchPh: 'Search by book, series or character...',
        filterAll: 'All reading statuses',
        filterRead: '✔ Read',
        filterReading: '📖 Reading',
        filterPlan: '⏳ Planned',
        toggleLabelsLabel: 'Show region names',
        secData: '5. Data & Map',
        btnLoadJson: '📥 Load Settings File',
        btnLoadJsonTitle: 'Load a saved settings JSON file',
        btnSaveJson: '💾 Download Backup (JSON)',
        btnLoadDemo: '🎬 View example',
        btnLoadDemoTitle: 'Load the demo map: eras, factions, pins and painted provinces',
        confirmLoadDemo:
            'Load the demo map? Your current eras, factions, pins and province paint will be replaced. Use Undo (Ctrl+Z) to get them back.',
        secSearch: 'Search the whole map',
        secSearchMob: 'Search the map',
        globalSearchPh: 'Era, faction, region or pin...',
        globalSearchPhMob: 'Faction, region, pin...',
        clearSearchLabel: 'Clear search',
        searchGroupEras: 'Eras',
        searchGroupFactions: 'Factions',
        searchGroupLabels: 'Labels',
        searchGroupPins: 'Pins',
        searchNothingFound: 'Nothing found',
        btnClearPaint: '🧹 Clear Era Paint',
        footerTitle: 'Chronicles of the Old World',
        footerDisclaimer: 'Unofficial fan project.',
        footerCopyright: 'Warhammer Fantasy © Games Workshop.',
        statusDesktop: 'RMB or Wheel — pan/zoom map, keys 1–4 — tools',
        statusMobView: '1 finger — pan map, 2 fingers — zoom',
        statusMobTool: 'Stick — pan map, hold — move marker',
        mapNotFound: 'Map file not found',
        // Modals
        modalPinTitleNew: 'New Event Pin',
        modalPinTitleEdit: 'Event Card',
        lblPinName: 'Character or event name',
        lblPinFaction: 'Faction',
        lblPinBook: 'Book',
        lblPinEras: 'Eras',
        lblPinStatus: 'Status',
        lblPinNotes: 'Notes',
        modalFacTitleNew: 'New Faction',
        modalFacTitleEdit: 'Edit Faction',
        lblFacName: 'Faction name',
        lblFacColor: 'Map color',
        modalEraTitleNew: 'New Era',
        modalEraTitleEdit: 'Rename Era',
        lblEraName: 'Era name',
        modalLabelTitleNew: 'New Region',
        modalLabelTitleEdit: 'Region Name',
        lblLabelText: 'Region name',
        lblLabelSize: 'Font size (px)',
        modalConfirmTitle: 'Confirmation',
        btnDelete: 'Delete',
        btnCancel: 'Cancel',
        btnSave: 'Save',
        btnConfirm: 'Confirm',
        // Toasts & dialogs
        toastLastEra: 'Cannot delete the last era',
        confirmDelEra: 'Delete era "{name}" and its painted regions?',
        toastEraDeleted: 'Era deleted',
        toastSelectEraForFill: 'Select a specific era to paint regions',
        toastSelectFacMob: 'Select a faction in the menu (☰)',
        toastSelectFacDesk: 'Select a faction from the list on the left',
        toastFacUpdated: 'Faction updated',
        toastFacAdded: 'Faction added',
        toastLastFac: 'Cannot delete the last faction',
        confirmDelFac: 'Delete faction "{name}" and erase its territories across all eras?',
        toastFacDeleted: 'Faction deleted',
        toastDragPin: 'Drag the pin to the desired location',
        toastDragLabel: 'Drag the label to the desired location',
        toastPinPosSaved: 'Pin position saved',
        toastLabelPosSaved: 'Label position saved',
        confirmClearPaint: 'Clear all painted regions for the current era?',
        toastPaintCleared: 'Current era paint cleared',
        toastEnterPinName: 'Enter character or event name',
        toastEnterEraName: 'Enter era name',
        toastStorageFull: 'Browser storage is full, please export JSON!',
        toastSelectOneEra: 'Select at least one era',
        toastPinUpdated: 'Pin updated',
        toastPinAdded: 'Pin added',
        confirmDelPin: 'Delete this pin?',
        toastPinDeleted: 'Pin deleted',
        toastEnterLabel: 'Enter a region name',
        toastLabelUpdated: 'Label updated',
        toastLabelAdded: 'Label added',
        confirmDelLabel: 'Delete this region label?',
        toastLabelDeleted: 'Label deleted',
        toastJsonLoaded: 'Settings file loaded',
        toastJsonError: 'Error reading file',
        toastNewerSchema: 'File was created in a newer version of the app!',
        toastPartialImport: 'This file is partial: only the active era is inside. Other eras are kept locally.',
        toastAutoSaveOk: 'Saved in this browser. To move to another device, use "Download Backup (JSON)".',
        toastAutoSaveExe: 'Launch via "Летопись Старого Света.exe" to enable file autosave.',
        toastUndone: 'Action undone',
        toastRedone: 'Action redone',
        editBtnTitle: 'Edit',
        findPinTitle: 'Locate on map',
        joyTitle: 'Map navigation joystick',
        zoomInTitle: 'Zoom in',
        zoomOutTitle: 'Zoom out',
        undoTitleMob: 'Undo',
        redoTitleMob: 'Redo',
    },
};

const PRESETS_EN = {
    eras: {
        era_legends: 'Time of Legends',
        era_legends_mob: 'Time of Legends',
        era_karl: 'Reign of Karl Franz',
        era_endtimes: 'The End Times',
    },
    eraYears: {
        era_legends: 'before 1 IC',
        era_karl: '2502-2519 IC',
        era_endtimes: '2519-2528 IC',
    },
    factions: {
        empire: 'The Empire',
        dwarfs: 'Dwarfs (Dawi)',
        highelves: 'High Elves',
        darkelves: 'Dark Elves',
        woodelves: 'Wood Elves',
        undead: 'Undead Legions',
        skaven: 'Skaven',
        chaos: 'Warriors of Chaos',
        greenskins: 'Greenskins',
        tombkings: 'Tomb Kings',
        vampires: 'Vampire Counts',
    },
    pins: {
        1: {
            name: 'Aenarion',
            book: 'The Sundering Trilogy',
            notes: 'The first Phoenix King, who saved the world from the first Chaos incursion at the cost of his own curse.',
        },
        2: {
            name: 'Malekith',
            book: 'Caledor (The Sundering)',
            notes: 'Founding of the Dark Elf kingdom in the Land of Chill.',
        },
        3: {
            name: 'Nagash',
            book: 'Rise of Nagash Trilogy',
            notes: 'Birth of necromancy in Nehekhara and creation of the Black Pyramid.',
        },
        4: {
            name: 'Sigmar',
            book: 'Legend of Sigmar Trilogy',
            notes: 'Unification of the human tribes and the Battle of Black Fire Pass.',
        },
    },
    labels: {
        1: 'Naggaroth',
        2: 'Ulthuan',
        4: 'The Empire',
        6: 'Worlds Edge Mountains',
        7: 'Nehekhara',
    },
};

function detectInitialLang() {
    const saved = localStorage.getItem('wh_lang');
    if (saved === 'ru' || saved === 'en') return saved;
    const nav = (navigator.language || 'ru').toLowerCase();
    return nav.startsWith('ru') ? 'ru' : 'en';
}

let currentLang = detectInitialLang();

function t(key, vars = null) {
    const dict = I18N_DICT[currentLang] || I18N_DICT.ru;
    let str = dict[key] !== undefined ? dict[key] : I18N_DICT.ru[key] || key;
    if (vars) {
        Object.keys(vars).forEach((k) => {
            str = str.replace(`{${k}}`, vars[k]);
        });
    }
    return str;
}

/* Мобильный вариант строки: ключ с суффиксом Mob подменяет обычный только на телефоне */
function tMob(key) {
    const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;
    if (isMob) {
        const dict = I18N_DICT[currentLang] || I18N_DICT.ru;
        const mobKey = key + 'Mob';
        if (dict[mobKey] !== undefined) return t(mobKey);
    }
    return t(key);
}

function getLocalizedPresets(lang) {
    const isEn = lang === 'en';
    const eras = DEFAULT_ERAS.map((e) => ({
        ...e,
        name: isEn && PRESETS_EN.eras[e.id] ? PRESETS_EN.eras[e.id] : e.name,
        year: isEn && PRESETS_EN.eraYears[e.id] ? PRESETS_EN.eraYears[e.id] : e.year,
    }));
    const factions = DEFAULT_FACTIONS.map((f) => ({
        ...f,
        name: isEn && PRESETS_EN.factions[f.id] ? PRESETS_EN.factions[f.id] : f.name,
    }));
    const pins = DEFAULT_PINS.map((p) => {
        const tr = isEn ? PRESETS_EN.pins[p.id] : null;
        return tr ? { ...p, name: tr.name, book: tr.book, notes: tr.notes } : { ...p };
    });
    const labels = DEFAULT_LABELS.map((l) => ({
        ...l,
        text: isEn && PRESETS_EN.labels[l.id] ? PRESETS_EN.labels[l.id] : l.text,
    }));
    return { eras, factions, pins, labels };
}

function applyStaticTranslations() {
    document.documentElement.lang = currentLang;
    document.title = t('pageTitle');

    /* 30.12: заголовок собран из двух языковых вариантов (полный и мобильный), их переводит data-i18n */
    const h1 = document.querySelector('.header h1');
    if (h1 && !h1.querySelector('[data-i18n]')) h1.textContent = t('headerTitle');

    const menuBtn = document.getElementById('mobileMenuToggle');
    if (menuBtn) menuBtn.title = t('menuToggleTitle');

    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
        langBtn.textContent = currentLang.toUpperCase();
        langBtn.title = t('langSwitchTitle');
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
        el.textContent = tMob(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
        el.placeholder = tMob(el.dataset.i18nPh);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
        el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
        el.title = t(el.dataset.i18nTitle);
    });

    const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;
    const sb = document.getElementById('statusBar');
    if (sb && typeof state !== 'undefined') {
        if (isMob) {
            sb.textContent = state.mode === 'view' ? t('statusMobView') : t('statusMobTool');
        } else {
            sb.textContent = t('statusDesktop');
        }
    }
}

function setLanguage(lang, applyPresetData = false) {
    currentLang = lang === 'en' ? 'en' : 'ru';
    try {
        localStorage.setItem('wh_lang', currentLang);
        localStorage.setItem('wh_lang_chosen', '1');
    } catch (e) {
        console.warn('localStorage write skipped on language switch:', e);
    }

    if (applyPresetData && typeof state !== 'undefined') {
        const presets = getLocalizedPresets(currentLang);
        const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;
        state.eras = presets.eras.map((e) =>
            isMob && e.id === 'era_legends'
                ? { ...e, name: currentLang === 'en' ? PRESETS_EN.eras.era_legends_mob : 'Время легенд' }
                : e,
        );
        state.factions = presets.factions;
        state.pins = presets.pins;
        state.labels = presets.labels;
        if (typeof saveState === 'function') saveState();
    }

    applyStaticTranslations();
    if (typeof renderEras === 'function') {
        renderEras();
        switchEra();
        renderFactions();
        renderPins();
        renderLabels();
    }
    if (typeof refreshOpenModalsLocale === 'function') {
        refreshOpenModalsLocale();
    }
}

function toggleLanguage() {
    const next = currentLang === 'ru' ? 'en' : 'ru';
    const targetPresets = getLocalizedPresets(next);
    const isMob = typeof IS_MOBILE !== 'undefined' && IS_MOBILE;

    state.eras.forEach((e) => {
        const stdRu = DEFAULT_ERAS.find((x) => x.id === e.id);
        const stdEn = targetPresets.eras.find((x) => x.id === e.id);
        if (stdRu && stdEn && (e.name === stdRu.name || e.name === 'Время легенд' || e.name === 'Time of Legends' || e.name === PRESETS_EN.eras[e.id])) {
            e.name = isMob && e.id === 'era_legends' ? (next === 'en' ? 'Time of Legends' : 'Время легенд') : stdEn.name;
        }
        if (e.year) {
            if (stdRu && stdEn && (e.year === stdRu.year || e.year === PRESETS_EN.eraYears[e.id])) {
                e.year = stdEn.year;
            } else if (next === 'en') {
                e.year = e.year.replace(/\bИК\b/g, 'IC');
            } else {
                e.year = e.year.replace(/\bIC\b/g, 'ИК');
            }
        }
    });

    state.factions.forEach((f) => {
        const stdRu = DEFAULT_FACTIONS.find((x) => x.id === f.id);
        const stdEn = targetPresets.factions.find((x) => x.id === f.id);
        if (stdRu && stdEn && (f.name === stdRu.name || f.name === PRESETS_EN.factions[f.id])) {
            f.name = stdEn.name;
        }
    });

    state.pins.forEach((p) => {
        const stdRu = DEFAULT_PINS.find((x) => x.id === p.id);
        const stdEn = targetPresets.pins.find((x) => x.id === p.id);
        if (stdRu && stdEn && (p.name === stdRu.name || (PRESETS_EN.pins[p.id] && p.name === PRESETS_EN.pins[p.id].name))) {
            p.name = stdEn.name;
            p.book = stdEn.book;
            p.notes = stdEn.notes;
        }
    });

    state.labels.forEach((l) => {
        const stdRu = DEFAULT_LABELS.find((x) => x.id === l.id);
        const stdEn = targetPresets.labels.find((x) => x.id === l.id);
        if (stdRu && stdEn && (l.text === stdRu.text || l.text === PRESETS_EN.labels[l.id])) {
            l.text = stdEn.text;
        }
    });

    if (typeof saveState === 'function') saveState();
    setLanguage(next, false);
}

function syncHistoryLocale() {
    if (typeof state === 'undefined') return;
    const targetPresets = getLocalizedPresets(currentLang);

    state.pins.forEach((p) => {
        const stdRu = DEFAULT_PINS.find((x) => x.id === p.id);
        const stdEn = targetPresets.pins.find((x) => x.id === p.id);
        if (stdRu && stdEn && (p.name === stdRu.name || (PRESETS_EN.pins[p.id] && p.name === PRESETS_EN.pins[p.id].name))) {
            p.name = stdEn.name;
            p.book = stdEn.book;
            p.notes = stdEn.notes;
        }
    });

    state.labels.forEach((l) => {
        const stdRu = DEFAULT_LABELS.find((x) => x.id === l.id);
        const stdEn = targetPresets.labels.find((x) => x.id === l.id);
        if (stdRu && stdEn && (l.text === stdRu.text || l.text === PRESETS_EN.labels[l.id])) {
            l.text = stdEn.text;
        }
    });
}

function confirmWelcomeLang(lang) {
    const applyPresets = document.getElementById('welcomeApplyPresets').checked;
    setLanguage(lang, applyPresets);
    closeModal('welcomeLangModal');
}

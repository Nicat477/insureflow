import type { Key } from './preferences'
type Extra = 'theme' | 'speech'
export const labels: Record<Key | Extra, readonly [string,string,string]> = {
 contrast:['Kontrast rejimi','High contrast','Высокий контраст'],
 theme:['Qaranlıq rejim','Dark mode','Тёмный режим'],
 text:['Daha böyük mətn','Larger text','Крупный текст'],
 spacing:['Hərf aralığı','Letter spacing','Интервал букв'],
 line:['Xətt hündürlüyü','Line height','Межстрочный интервал'],
 alignment:['Mətn mövqeyi','Text alignment','Выравнивание текста'],
 links:['Linklərin seçimi','Highlight links','Выделить ссылки'],
 headings:['Başlıqları seç','Highlight headings','Выделить заголовки'],
 motion:['Animasiyalara fasilə ver','Pause animations','Остановить анимацию'],
 images:['Şəkilləri gizlət','Hide decorative images','Скрыть декоративные изображения'],
 readable:['Disleksiya rejimi','Reading-friendly font','Удобный шрифт'],
 cursor:['Kursor','Large cursor','Крупный курсор'],
 guide:['Əlfəcin','Reading guide','Линейка для чтения'],
 mask:['Oxu maskası','Reading mask','Маска для чтения'],
 warm:['Mavi işıq filtri','Blue light filter','Фильтр синего света'],
 saturation:['Doyma','Saturation','Насыщенность изображений'],
 hints:['Köməkçi mətnlər','Control hints','Подсказки элементов'],
 alt:['Alternativ mətn','Alternative text','Альтернативный текст'],
 magnify:['Məzmun böyüdücü','Content magnifier','Увеличение текста'],
 mute:['Səsləri söndür','Mute sounds','Выключить звук'],
 speech:['Seçilmiş mətni səsləndir','Read selected text','Озвучить выделенный текст'],
}
export const words = {
 az:{title:'Müyəssərlik menyusu',subtitle:'Görünüşü öz ehtiyacına uyğunlaşdır',close:'Bağla',reset:'Parametrləri sıfırla',active:'aktiv parametr',off:'Sönülü',on:'Aktiv',normal:'Standart',center:'Mərkəz',left:'Sola',low:'Az',gray:'Boz',large:'Böyük menyu',regular:'Normal menyu',help:'Əlfəcin və oxu maskası göstəricini izləyir. Klaviaturada Alt + ↑ / ↓ ilə hərəkət etdir.',voice:'Səsləndirmək üçün əvvəlcə səhifədə mətn seç. Uyğun lokal səs tələb olunur.',noSelection:'Əvvəlcə menyunu bağla və səhifədə mətn seç.',noVoice:'Bu dil üçün lokal səs tapılmadı.',reading:'Mətn səsləndirilir.',stop:'Səsləndirməni dayandır',saved:'Parametrlər bu brauzerdə saxlanılır.',brand:'InsureFlow · Accessibility'},
 en:{title:'Accessibility menu',subtitle:'Adjust the interface to your needs',close:'Close',reset:'Reset preferences',active:'active settings',off:'Off',on:'On',normal:'Default',center:'Center',left:'Left',low:'Low',gray:'Grayscale',large:'Large menu',regular:'Normal menu',help:'The reading guide and mask follow the pointer. Use Alt + ↑ / ↓ to move them with the keyboard.',voice:'Select text on the page first. A matching local voice is required.',noSelection:'Close the menu and select text on the page first.',noVoice:'No local voice for this language was found.',reading:'Reading selected text.',stop:'Stop reading',saved:'Preferences are saved in this browser.',brand:'InsureFlow · Accessibility'},
 ru:{title:'Меню доступности',subtitle:'Настройте интерфейс под свои потребности',close:'Закрыть',reset:'Сбросить настройки',active:'активных настроек',off:'Выкл.',on:'Вкл.',normal:'По умолчанию',center:'По центру',left:'Слева',low:'Низкая',gray:'Оттенки серого',large:'Большое меню',regular:'Обычное меню',help:'Линейка и маска следуют за указателем. Используйте Alt + ↑ / ↓ для перемещения с клавиатуры.',voice:'Сначала выделите текст на странице. Нужен подходящий локальный голос.',noSelection:'Закройте меню и сначала выделите текст на странице.',noVoice:'Локальный голос для этого языка не найден.',reading:'Чтение выделенного текста.',stop:'Остановить чтение',saved:'Настройки сохраняются в этом браузере.',brand:'InsureFlow · Accessibility'},
} as const

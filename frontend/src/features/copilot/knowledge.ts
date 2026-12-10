// InsureFlow KB v2: original educational summaries; source links, no scraped legal texts.
export type Lang = 'az' | 'en' | 'ru'
type Copy = Record<Lang, string>
type Entry = { meta?: { category:string; reviewedOn:string; kind:string; publisher?:string; section?:string; sourceId?:string; version?:string; sourceLanguage?:Lang };  id: string; title: Copy; text: Copy; terms: string; source: 'general' | 'app' | 'official'; url?: string }
const l = (az: string, en: string, ru: string): Copy => ({az,en,ru})
const baseKnowledge: Entry[] = [
 {id:'insurance',title:l('Sığorta nədir?','What is insurance?','Что такое страхование?'),text:l('Sığorta müqavilədə göstərilən risklər baş verdikdə maliyyə itkilərinin qarşılanmasına kömək edən mexanizmdir. Təminat, istisnalar və limitlər müqavilədən asılıdır.','Insurance helps cover financial losses from risks specified in a contract. Coverage, exclusions and limits depend on the policy.','Страхование помогает компенсировать финансовые потери от рисков, указанных в договоре. Покрытие, исключения и лимиты зависят от полиса.'),terms:'sığorta sigorta insurance страхование',source:'general'},
 {id:'premium',title:l('Sığorta haqqı','Insurance premium','Страховая премия'),text:l('Sığorta haqqı təminat üçün ödənilən məbləğdir. Bu, sığorta məbləği və ya hadisə zamanı ödənilən kompensasiya ilə eyni deyil.','A premium is the amount paid for coverage. It is not the sum insured or claim compensation.','Премия — плата за страховое покрытие, а не страховая сумма или возмещение.'),terms:'premium haqqı haqqi qiymət price премия стоимость',source:'general'},
 {id:'coverage',title:l('Sığorta təminatı','Insurance coverage','Страховое покрытие'),text:l('Təminat müqavilənin hansı riskləri və hansı limitlər daxilində əhatə etdiyini bildirir. İstisnalar ayrıca nəzərə alınır.','Coverage describes the risks and limits included in the policy. Exclusions must also be considered.','Покрытие определяет включённые риски и лимиты. Следует учитывать исключения.'),terms:'təminat teminat coverage limit məbləğ покрытие лимит',source:'general'},
 {id:'deductible',title:l('Franşiza','Deductible','Франшиза'),text:l('Franşiza müqavilədə müəyyən edilmiş qaydaya uyğun olaraq zərərin sığortalının üzərində qalan hissəsidir. Onun növü və tətbiqi şərtlərdən asılıdır.','A deductible is the portion of a loss retained by the insured under the policy terms. Its application depends on the contract.','Франшиза — часть убытка, остающаяся на страхователе согласно условиям договора.'),terms:'franşiza fransiza deductible excess франшиза',source:'general'},
 {id:'exclusions',title:l('İstisnalar','Exclusions','Исключения'),text:l('İstisna müqavilənin əhatə etmədiyi hadisə və ya haldır. Konkret təminatı müəyyən etmək üçün müqavilənin şərtlərini oxumaq lazımdır.','An exclusion is an event or circumstance not covered by the policy. Consult the actual policy terms for specific coverage.','Исключение — событие или обстоятельство, не покрываемое договором. Проверяйте конкретные условия полиса.'),terms:'istisna exclusions excluded не покрывается исключения',source:'general'},
 {id:'motor',title:l('Avtomobil sığortası','Motor insurance','Автострахование'),text:l('Avtomobil sığortası məhsulun şərtlərinə görə nəqliyyat vasitəsinə dəyən zərəri və ya üçüncü şəxslər qarşısında məsuliyyəti əhatə edə bilər. InsureFlow-da Motor kalkulyatoru yalnız demo qiymət verir.','Motor insurance may cover vehicle damage or third-party liability depending on the product. InsureFlow Motor quotes are illustrative only.','Автострахование может покрывать ущерб автомобилю или ответственность перед третьими лицами. Расчёт Motor в InsureFlow демонстрационный.'),terms:'avtomobil maşın masin kasko casco motor vehicle car авто каско автомобиль',source:'general'},
 {id:'property',title:l('Əmlak sığortası','Property insurance','Страхование имущества'),text:l('Əmlak sığortası müqavilədə nəzərdə tutulan ev və ya digər əmlak riskləri üzrə maliyyə müdafiəsi verə bilər. Konkret risklər və ödəniş qaydası müqavilədən asılıdır.','Property insurance can provide financial protection for specified risks to buildings or other property. Covered risks and compensation depend on the contract.','Страхование имущества может защищать от финансовых потерь при оговорённых рисках для здания или другого имущества.'),terms:'əmlak emlak ev mənzil menzil property home house имущество квартира дом',source:'general'},
 {id:'health',title:l('Sağlamlıq sığortası','Health insurance','Медицинское страхование'),text:l('Sağlamlıq sığortası müqavilədə nəzərdə tutulan tibbi xidmət xərclərinin qarşılanmasına kömək edə bilər. Xidmət şəbəkəsi, limitlər və istisnalar məhsula görə dəyişir.','Health insurance may help cover eligible medical expenses. Provider networks, limits and exclusions vary by policy.','Медицинское страхование может покрывать предусмотренные договором медицинские расходы. Сеть, лимиты и исключения различаются.'),terms:'sağlamlıq saglamliq tibbi tibb health medical здоровье медицина медицинское',source:'general'},
 {id:'travel',title:l('Səyahət sığortası','Travel insurance','Страхование путешествий'),text:l('Səyahət sığortası səfər zamanı müqavilədə göstərilmiş riskləri əhatə edə bilər. Ölkə, müddət, fəaliyyətlər və istisnalar nəzərə alınmalıdır.','Travel insurance may cover specified risks during a trip. Destination, duration, activities and exclusions matter.','Страхование путешествий может покрывать оговорённые риски во время поездки. Важны страна, срок, занятия и исключения.'),terms:'səyahət seyahet səfər travel trip путешествие поездка',source:'general'},
 {id:'life',title:l('Həyat sığortası','Life insurance','Страхование жизни'),text:l('Həyat sığortası müqavilədə müəyyən edilmiş həyatla bağlı risklər və ya hadisələr üzrə təminat verə bilər. Bu məhsul InsureFlow kalkulyatorunda hazırda mövcud deyil.','Life insurance can cover specified life-related events or risks. It is not currently a product in the InsureFlow calculator.','Страхование жизни может покрывать предусмотренные договором риски или события, связанные с жизнью. В калькуляторе InsureFlow такого продукта пока нет.'),terms:'həyat heyat life жизнь жизни',source:'general'},
 {id:'liability',title:l('Məsuliyyət sığortası','Liability insurance','Страхование ответственности'),text:l('Məsuliyyət sığortası müqavilədə əhatə edilən hallarda üçüncü şəxsə vurulan zərərlə bağlı maliyyə məsuliyyətini qarşılamağa kömək edə bilər.','Liability insurance may help cover financial liability for harm to third parties in covered circumstances.','Страхование ответственности может покрывать финансовую ответственность за ущерб третьим лицам в предусмотренных случаях.'),terms:'məsuliyyət mesuliyyet third party liability ответственность',source:'general'},
 {id:'claim',title:l('Sığorta hadisəsi və müraciət','Insurance claim','Страховой случай и заявление'),text:l('Hadisə müraciəti sığortaçıdan müqavilə üzrə zərərin qarşılanmasını istəməkdir. InsureFlow-da Claims bölməsində aktiv müqavilə seçilir, hadisə təsviri və məbləğ daxil edilir. Bu real sığorta müraciəti deyil.','A claim requests compensation under a policy. In InsureFlow Claims, select an active policy and enter a description and amount. This is a demo, not a real claim.','Заявление запрашивает возмещение по полису. В разделе Claims выберите активный полис, укажите описание и сумму. Это демонстрация.'),terms:'hadisə hadise claim zərər zerer müraciət заявление случай убыток',source:'app'},
 {id:'policy',title:l('Sığorta müqaviləsi','Insurance policy','Страховой полис'),text:l('Müqavilə sığorta münasibətlərinin şərtlərini müəyyən edir. InsureFlow Policies bölməsində demo müqavilələrin növü, haqqı, tarixləri və statusu görünür.','A policy sets the insurance terms. InsureFlow Policies shows demo product, premium, dates and status.','Полис определяет условия страхования. В InsureFlow Policies отображаются продукт, премия, даты и статус демо-полиса.'),terms:'müqavilə muqavile polis policy contract полис договор',source:'app'},
 {id:'calculator',title:l('Demo kalkulyator','Demo calculator','Демо-калькулятор'),text:l('InsureFlow Motor, Property, Travel və Health üzrə 100–1 000 000 AZN təminat və 1, 3, 6 və ya 12 ay müddət üçün nümunəvi qiymət hesablayır. Real tarif deyil.','InsureFlow estimates illustrative Motor, Property, Travel and Health premiums for coverage of 100–1,000,000 AZN and 1, 3, 6 or 12 months. These are not market rates.','InsureFlow рассчитывает демонстрационную стоимость Motor, Property, Travel и Health при сумме 100–1 000 000 AZN и сроке 1, 3, 6 или 12 месяцев. Это не реальные тарифы.'),terms:'kalkulyator hesabla hesablama calculator quote calculate estimate калькулятор рассчитать расчёт',source:'app'},
 {id:'application',title:l('Əmlak müraciəti','Property application','Заявка на имущество'),text:l('Properties bölməsində demo rezervasiya seçilir. Applications bölməsində müraciət yaradılır, CRM sinxronizasiyası və demo ödəniş uyğunlaşdırması tamamlanır. Sonra müqavilə rəsmiləşdirilir.','Select a demo reservation in Properties. Create an application, sync CRM and reconcile a simulated payment. Then issue a demo policy.','Выберите демо-бронирование в Properties. Создайте заявку, синхронизируйте CRM и сверьте демо-платёж. Затем оформите демо-полис.'),terms:'application müraciət muraciet rezervasiya reservation заявка бронирование',source:'app'},
 {id:'payment',title:l('Demo ödəniş uyğunlaşdırması','Demo payment reconciliation','Сверка демо-платежей'),text:l('Sistem müraciətin referansını, məbləğini və valyutasını yoxlayır. Səhv məbləğ və ya təkrar ödəniş yoxlama tələb edir. Real pul köçürülmür.','The system checks application reference, amount and currency. Wrong amounts or duplicates require review. No real money is transferred.','Система проверяет ссылку на заявку, сумму и валюту. Неверная сумма или дубликат требуют проверки. Реальных переводов нет.'),terms:'ödəniş odenis payment reconciliation finance 1c 1с платеж платёж сверка',source:'app'},
 {id:'crm',title:l('CRM və Bitrix24','CRM and Bitrix24','CRM и Bitrix24'),text:l('InsureFlow demo Bitrix24 servisinə müraciət məlumatlarını sinxronizasiya edir. Uğursuz ssenaridə status Failed olur və təkrar cəhd mümkündür. Bu real Bitrix24 hesabı deyil.','InsureFlow syncs application records to a Bitrix24 mock. A failed scenario can be retried. No real corporate Bitrix24 account is connected.','InsureFlow синхронизирует заявки с имитацией Bitrix24. При сбое можно повторить попытку. Реальная корпоративная система не подключена.'),terms:'crm bitrix24 bitrix sinxronizasiya sync integration интеграция синхронизация',source:'app'},
 {id:'emlax',title:l('Emlax inteqrasiyası','Emlax integration','Интеграция Emlax'),text:l('Emlax demo servisi əmlak rezervasiyalarını təqdim edir. Yalnız uyğun rezervasiya üçün müraciət yaradılır. Məkanlar və məlumatlar nümunəvidir.','The Emlax mock supplies property reservations. Applications can be created for eligible reservations only. Locations and records are fictional.','Имитация Emlax предоставляет бронирования объектов. Заявки создаются только для подходящих броней. Данные вымышлены.'),terms:'emlax əmlak rezervasiya properties reservation эmlax бронь',source:'app'},
 {id:'privacy',title:l('Hesab izolyasiyası','Account privacy','Изоляция аккаунтов'),text:l("InsureFlow hesab məlumatlarını təsdiqlənmiş hesab üzrə ayırır. Copilot söhbətləri səhifənin yaddaşında, hazırlanmış demo sənəd kontekstini məhdud müddət lokal server yaddaşında saxlayır. Real şəxsi məlumat daxil etmə.","InsureFlow separates workspace records using verified accounts. Conversations are kept in page memory and prepared demo document context is held temporarily in local server memory. Do not enter real personal information.","InsureFlow разделяет данные по проверенным аккаунтам. Диалоги хранятся в памяти страницы, контекст демо-документа временно — в памяти локального сервера. Не вводите реальные личные данные."),terms:'məxfilik mexfilik təhlükəsizlik privacy security database auth hesab account безопасность конфиденциальность аккаунт',source:'app'},
 {id:'documents',title:l('Demo PDF sənədləri','Demo PDF documents','Демо-документы PDF'),text:l("Policies bölməsində uyğun demo müqavilələri PDF kimi yükləmək mümkündür. Lokal AI aktiv olduqda Copilot uydurma PDF və şəkilləri analiz edir. Bunlar hüquqi qüvvəyə malik sığorta sənədləri deyil.","Eligible demo policies can be downloaded as PDFs in Policies. With local AI enabled, Copilot analyzes fictional PDF and image samples. These are not valid insurance certificates.","Демо-полисы можно скачать в разделе Policies. При включённом локальном ИИ Copilot анализирует вымышленные PDF и изображения. Это не действительные страховые документы."),terms:'pdf sənəd sened document certificate şəhadətnamə документ сертификат',source:'app'},
 {"id":"insurer","title":{"az":"Sığortaçı","en":"Insurer","ru":"Страховщик"},"text":{"az":"Sığortaçı müvafiq lisenziya əsasında sığorta təminatı verən hüquqi şəxsdir.","en":"An insurer is a legal entity licensed to provide insurance coverage.","ru":"Страховщик — юридическое лицо с лицензией на страхование."},"terms":"sigortaci sığortaçı insurer insurance company страховщик","source":"official","url":"https://www.cbar.az/law-130/law-no-519-iiiq"},
 {"id":"policyholder","title":{"az":"Sığortalı","en":"Policyholder","ru":"Страхователь"},"text":{"az":"Sığortalı sığorta müqaviləsini bağlayan tərəfdir; sığorta olunan şəxs həmişə onunla eyni olmaya bilər.","en":"A policyholder enters the insurance contract; the insured person may be someone else.","ru":"Страхователь заключает договор; застрахованным может быть другое лицо."},"terms":"sigortali sığortalı policyholder страховател","source":"official","url":"https://isb.az/az/faydali-melumatlar/sigorta-lugeti"},
 {"id":"beneficiary","title":{"az":"Faydalanan şəxs","en":"Beneficiary","ru":"Выгодоприобретатель"},"text":{"az":"Faydalanan şəxs müqavilə və qanunla nəzərdə tutulan hallarda ödəniş almaq hüququ olan şəxsdir.","en":"A beneficiary is entitled to payment in circumstances specified by contract or law.","ru":"Выгодоприобретатель имеет право на выплату в предусмотренных договором или законом случаях."},"terms":"faydalanan beneficiary выгодоприобретатель","source":"official","url":"https://isb.az/az/faydali-melumatlar/sigorta-lugeti"},
 {"id":"compulsory","title":{"az":"İcbari sığorta","en":"Compulsory insurance","ru":"Обязательное страхование"},"text":{"az":"İcbari sığorta qanunla müəyyən edilmiş sığorta növlərinə aiddir. Tələblər və şərtlər müvafiq qanundan yoxlanmalıdır.","en":"Compulsory insurance applies to legally prescribed insurance types. Check the applicable law for requirements.","ru":"Обязательное страхование предусмотрено законом. Требования следует проверять по действующим нормам."},"terms":"icbari icbarı compulsory mandatory обязательное обязательный","source":"official","url":"https://e-qanun.az/framework/22228"},
 {"id":"voluntary","title":{"az":"Könüllü sığorta","en":"Voluntary insurance","ru":"Добровольное страхование"},"text":{"az":"Könüllü sığorta tərəflərin razılaşdığı məhsul və müqavilə şərtləri əsasında seçilir.","en":"Voluntary insurance is selected under agreed product and contract terms.","ru":"Добровольное страхование выбирается на согласованных условиях договора."},"terms":"könüllü konullu voluntary optional добровольное","source":"official","url":"https://isb.az/az/faydali-melumatlar/sigorta-lugeti"},
 {"id":"motor-liability","title":{"az":"Avtomobilin icbari məsuliyyət sığortası","en":"Compulsory motor liability","ru":"Обязательная автогражданская ответственность"},"text":{"az":"Bu sığorta avtomobilin istifadəsi nəticəsində üçüncü şəxslərə vurulan zərərlə bağlı məsuliyyəti qanuni şərtlər daxilində əhatə edir. Öz avtomobilinin təmiri üçün KASKO ilə eyni deyil.","en":"Motor liability covers qualifying third-party harm arising from vehicle use. It is not the same as own-car damage insurance.","ru":"Автогражданская ответственность покрывает предусмотренный законом ущерб третьим лицам, а не собственному автомобилю."},"terms":"avtomobil icbari məsuliyyət avto icbari mtpl motor liability осаго автогражданская","source":"official","url":"https://isb.az/az/sigorta-novleri/avtoneqliyyat-vasitesi-sahiblerinin-mulki-mesuliyyetinin-icbari-sigortasi"},
 {"id":"property-compulsory","title":{"az":"Daşınmaz əmlakın icbari sığortası","en":"Compulsory property insurance","ru":"Обязательное страхование недвижимости"},"text":{"az":"Daşınmaz əmlakın icbari sığortasının məbləğ və şərtləri əmlakın növünə və yerləşməsinə görə fərqlənə bilər. Konkret tələbləri İSB-dən yoxla.","en":"Compulsory property insurance terms can vary by property type and location. Check the Bureau for applicable details.","ru":"Условия обязательного страхования недвижимости могут зависеть от типа и местоположения объекта. Уточняйте в Бюро."},"terms":"dasinmaz daşınmaz icbari emlak property compulsory недвижимость обязательное","source":"official","url":"https://isb.az/index.php/az/sigorta-novleri/dasinmaz-emlakin-icbari-sigortasi"},
 {"id":"official-check","title":{"az":"İcbari müqaviləni yoxlamaq","en":"Verify compulsory policy","ru":"Проверка обязательного полиса"},"text":{"az":"İSB-nin rəsmi yoxlama səhifəsində dəstəklənən icbari müqavilələri yoxlamaq mümkündür. InsureFlow demo müqavilələri həmin sistemə bağlı deyil.","en":"The Bureau provides an official verification page for supported compulsory policies. InsureFlow demo records are not connected to it.","ru":"Бюро предоставляет проверку поддерживаемых обязательных полисов. Демо-записи InsureFlow с ним не связаны."},"terms":"icbari müqavilə yoxla yoxlama verify verification policy check проверить проверка полиса","source":"official","url":"https://isb.az/az/insurance/check"},
 {"id":"official-calculator","title":{"az":"Rəsmi icbari sığorta kalkulyatoru","en":"Official compulsory insurance calculator","ru":"Официальный калькулятор обязательного страхования"},"text":{"az":"Real icbari sığorta haqqı üçün İSB-nin kalkulyatoruna bax. InsureFlow qiymətləri yalnız nümunə hesablamalardır.","en":"Use the Bureau calculator for compulsory insurance estimates. InsureFlow figures are illustrative only.","ru":"Для расчёта обязательного страхования используйте калькулятор Бюро. Цены InsureFlow демонстрационные."},"terms":"rəsmi resmi icbari kalkulyator official calculator официальный калькулятор","source":"official","url":"https://isb.az/index.php/az/insurance/calculator"},
 {"id":"reinsurance","title":{"az":"Təkrarsığorta","en":"Reinsurance","ru":"Перестрахование"},"text":{"az":"Təkrarsığorta sığortaçının qəbul etdiyi riskin bir hissəsini başqa sığortaçıya və ya təkrarsığortaçıya ötürməsi mexanizmidir.","en":"Reinsurance transfers part of an insurer’s assumed risk to another insurer or reinsurer.","ru":"Перестрахование передаёт часть принятого риска другому страховщику или перестраховщику."},"terms":"təkrarsığorta tekrarsigorta reinsurance перестрахование","source":"official","url":"https://www.cbar.az/law-130/law-no-519-iiiq"},
 {"id":"notification","title":{"az":"Hadisə barədə bildiriş","en":"Claim notification","ru":"Уведомление о страховом случае"},"text":{"az":"Hadisə olduqda sığortaçının bildiriş qaydasını və tələb olunan sənədləri yoxla. Vaxt tələbləri müqavilə və qanundan asılıdır.","en":"After an incident, check the insurer’s notification process and required documents. Deadlines depend on applicable terms and law.","ru":"После события уточните порядок уведомления и документы. Сроки зависят от договора и закона."},"terms":"bildiriş bildiris xəbər xeber notification report notify уведомление сообщить","source":"official","url":"https://www.cbar.az/page-73/questions-and-answers"},
 {"id":"insurance-complaint","title":{"az":"Sığorta şikayəti","en":"Insurance complaint","ru":"Страховая жалоба"},"text":{"az":"Ödəniş və ya müqavilə ilə bağlı anlaşılmazlıq olduqda sığortaçıdan yazılı izah istəmək və Mərkəzi Bankın rəsmi məlumatlarına baxmaq faydalıdır.","en":"For a dispute about a policy or payment, ask the insurer for written clarification and consult Central Bank information.","ru":"При споре о полисе или выплате запросите письменное объяснение и информацию Центрального банка."},"terms":"şikayət sikayet narazılıq complaint dispute жалоба спор","source":"official","url":"https://www.cbar.az/page-73/questions-and-answers"},
 {"id":"underwriting","title":{"az":"Anderraytinq","en":"Underwriting","ru":"Андеррайтинг"},"text":{"az":"Anderraytinq riskin qiymətləndirilməsi və sığorta şərtlərinin müəyyənləşdirilməsi prosesidir.","en":"Underwriting evaluates risk and helps determine insurance terms.","ru":"Андеррайтинг оценивает риск и помогает определить условия страхования."},"terms":"anderraytinq underwriting risk assessment андеррайтинг","source":"general"},
 {"id":"actuary","title":{"az":"Aktuari","en":"Actuary","ru":"Актуарий"},"text":{"az":"Aktuari ehtimal və statistika üsulları ilə sığorta risklərini və gələcək öhdəlikləri qiymətləndirir.","en":"An actuary uses probability and statistics to evaluate insurance risks and future obligations.","ru":"Актуарий применяет вероятность и статистику для оценки рисков и будущих обязательств."},"terms":"aktuari aktuar actuary actuarial актуарий","source":"general"},
 {"id":"risk","title":{"az":"Sığorta riski","en":"Insurance risk","ru":"Страховой риск"},"text":{"az":"Risk gələcəkdə baş verə biləcək qeyri-müəyyən hadisə ilə əlaqəli zərər ehtimalıdır.","en":"Risk is uncertainty about potential loss arising from a future event.","ru":"Риск — неопределённость относительно возможных потерь при будущем событии."},"terms":"risk risks ehtimal probability риск риски","source":"general"},
 {"id":"waiting-period","title":{"az":"Gözləmə müddəti","en":"Waiting period","ru":"Период ожидания"},"text":{"az":"Bəzi müqavilələrdə müəyyən təminat yalnız gözləmə müddəti bitdikdən sonra qüvvəyə minir. Konkret müqaviləni yoxla.","en":"Some policies activate specific coverage only after a waiting period. Check the contract.","ru":"В некоторых полисах отдельное покрытие действует только после периода ожидания."},"terms":"gözləmə gozleme waiting period период ожидания","source":"general"},
 {"id":"renewal","title":{"az":"Müqavilənin yenilənməsi","en":"Policy renewal","ru":"Продление полиса"},"text":{"az":"Yenilənmə zamanı müddət, qiymət, limit və istisnalar dəyişə bilər. Yeni şərtləri müqayisə etmək vacibdir.","en":"Renewal may change dates, premiums, limits or exclusions. Compare the new terms.","ru":"При продлении могут измениться сроки, премии, лимиты и исключения."},"terms":"yenilənmə yenilenme renewal renew продление продлить","source":"general"},
 {"id":"underinsurance","title":{"az":"Yetərsiz sığorta təminatı","en":"Underinsurance","ru":"Недостаточное страхование"},"text":{"az":"Sığorta limiti potensial zərərdən aşağı olduqda maliyyə boşluğu yarana bilər. Ödəniş qaydası konkret müqavilədən asılıdır.","en":"A limit below potential loss can leave a coverage gap. The payout method depends on the policy.","ru":"Лимит ниже возможного убытка может оставить часть потерь непокрытой."},"terms":"yetərsiz yetersiz underinsurance insufficient coverage недострахование","source":"general"},
 {"id":"network","title":{"az":"Tibbi xidmət şəbəkəsi","en":"Healthcare provider network","ru":"Сеть медицинских учреждений"},"text":{"az":"Tibbi sığorta məhsulunda xidmət göstərən müəssisələrin siyahısı və öncədən razılıq tələbləri ola bilər.","en":"Health policies may specify a provider network and prior authorization requirements.","ru":"Медицинский полис может определять сеть учреждений и требования предварительного согласования."},"terms":"klinika klinik hospital xəstəxana clinic network сеть клиника больница","source":"general"},
 {"id":"business-interruption","title":{"az":"Fəaliyyətin dayanması sığortası","en":"Business interruption insurance","ru":"Страхование перерыва в деятельности"},"text":{"az":"Bu məhsul müqavilədə əhatə edilən hadisədən sonra biznes gəlirinin itkisi və müəyyən xərclərlə bağlı təminat verə bilər.","en":"Business interruption insurance may cover lost business income and specified costs after a covered event.","ru":"Страхование перерыва в деятельности может покрывать потерю дохода и отдельные расходы после покрываемого события."},"terms":"business interruption biznes dayanma fəaliyyət перерыв деятельности","source":"general"},
 {"id":"cargo","title":{"az":"Yük sığortası","en":"Cargo insurance","ru":"Страхование грузов"},"text":{"az":"Yük sığortası daşınma zamanı müqavilədə müəyyən edilmiş zərər və itki risklərini əhatə edə bilər.","en":"Cargo insurance may cover specified risks of loss or damage during transport.","ru":"Страхование грузов может покрывать оговорённые риски потери или повреждения при перевозке."},"terms":"yük yuk cargo freight груз перевозка","source":"general"},
 {"id":"cyber-insurance","title":{"az":"Kiber sığorta","en":"Cyber insurance","ru":"Киберстрахование"},"text":{"az":"Kiber sığorta müqavilədən asılı olaraq müəyyən məlumat təhlükəsizliyi hadisələrindən yaranan maliyyə zərərlərini əhatə edə bilər.","en":"Cyber insurance may cover specified financial losses arising from information security incidents.","ru":"Киберстрахование может покрывать оговорённые финансовые потери от инцидентов информационной безопасности."},"terms":"kiber cyber kibersigorta киберстрахование кибер","source":"general"},
]
// V9_SUPPLEMENT_START
const supplementalKnowledge: Entry[] = [
  {
    "id": "v9-insured",
    "title": {
      "az": "Sığorta olunan",
      "en": "Insured person or entity",
      "ru": "Застрахованное лицо"
    },
    "text": {
      "az": "Sığorta olunan müqavilədə riski və ya mənafeyi sığortalanan şəxsdir. Sığortalı ilə eyni şəxs olmaya bilər.",
      "en": "The insured is the person or entity whose interest or risk is covered; the policyholder may be different.",
      "ru": "Застрахованное лицо — лицо, чей интерес или риск покрывается; страхователь может быть другим лицом."
    },
    "terms": "sığorta olunan insured застрахованный",
    "source": "general",
    "meta": {
      "category": "fundamentals",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-insurable-interest",
    "title": {
      "az": "Sığorta marağı",
      "en": "Insurable interest",
      "ru": "Страховой интерес"
    },
    "text": {
      "az": "Sığorta marağı əmlakın qorunması və ya zərərin baş verməməsi ilə bağlı qanuni maliyyə və ya digər mənafe anlayışıdır. Hüquqi tələblər ölkəyə görə fərqlənir.",
      "en": "Insurable interest is a legitimate financial or other stake in avoiding a loss. Legal requirements vary by jurisdiction.",
      "ru": "Страховой интерес — законная имущественная или иная заинтересованность в отсутствии убытка. Правила зависят от страны."
    },
    "terms": "maraq interest интерес",
    "source": "general",
    "meta": {
      "category": "fundamentals",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-peril",
    "title": {
      "az": "Sığorta riski mənbəyi",
      "en": "Peril",
      "ru": "Опасность как причина ущерба"
    },
    "text": {
      "az": "Peril zərərə səbəb olan hadisə növüdür, məsələn, yanğın. Hər belə hadisə avtomatik təminata daxil deyil.",
      "en": "A peril is a cause of loss, such as fire. Not every peril is automatically covered.",
      "ru": "Опасность — причина ущерба, например пожар. Не все опасности входят в покрытие."
    },
    "terms": "peril təhlükə hazard səbəb причина",
    "source": "general",
    "meta": {
      "category": "fundamentals",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-hazard",
    "title": {
      "az": "Riski artıran amil",
      "en": "Hazard",
      "ru": "Фактор риска"
    },
    "text": {
      "az": "Hazard zərərin baş vermə ehtimalını və ya ağırlığını artıran şəraitdir. Məsələn, su sızması riski yaradan köhnə boru.",
      "en": "A hazard is a condition increasing the likelihood or severity of loss, such as an aging water pipe.",
      "ru": "Фактор риска — обстоятельство, повышающее вероятность или размер убытка, например изношенная труба."
    },
    "terms": "hazard amil faktor фактор",
    "source": "general",
    "meta": {
      "category": "fundamentals",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-frequency",
    "title": {
      "az": "Hadisə tezliyi",
      "en": "Claim frequency",
      "ru": "Частота страховых случаев"
    },
    "text": {
      "az": "Hadisə tezliyi seçilmiş dövrdə risk vahidinə düşən hadisələrin sayını ölçür. Nəticə müqayisə üçün eyni ekspozisiya vahidi ilə hesablanmalıdır.",
      "en": "Claim frequency measures claims per exposure unit over a period. Comparisons require consistent exposure units.",
      "ru": "Частота — число случаев на единицу экспозиции за период. Для сравнения единицы должны совпадать."
    },
    "terms": "frequency tezlik частота",
    "source": "general",
    "meta": {
      "category": "actuarial",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-severity",
    "title": {
      "az": "Orta zərər məbləği",
      "en": "Claim severity",
      "ru": "Средний размер убытка"
    },
    "text": {
      "az": "Sadə orta zərər göstəricisi zərərlərin ümumi məbləğinin hadisələrin sayına bölünməsidir. Ödənilmiş və yaranmış zərər anlayışlarını qarışdırmamaq lazımdır.",
      "en": "Simple average claim severity is total claim cost divided by claim count. Paid and incurred amounts must not be mixed.",
      "ru": "Средний размер — общая сумма убытков, делённая на число случаев. Выплаченные и понесённые убытки не следует смешивать."
    },
    "terms": "severity average loss orta zərər тяжесть",
    "source": "general",
    "meta": {
      "category": "actuarial",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-exposure",
    "title": {
      "az": "Risk ekspozisiyası",
      "en": "Exposure",
      "ru": "Экспозиция риска"
    },
    "text": {
      "az": "Ekspozisiya sığorta riskinin ölçü vahididir; məsələn, bir avtomobilin bir il sığortalanması bir avtomobil-il kimi ifadə oluna bilər.",
      "en": "Exposure measures the amount of risk, for example one insured vehicle for one year is one vehicle-year.",
      "ru": "Экспозиция измеряет объём риска: один застрахованный автомобиль за год — один автомобиле-год."
    },
    "terms": "exposure ekspozisiya экспозиция",
    "source": "general",
    "meta": {
      "category": "actuarial",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-pure-premium",
    "title": {
      "az": "Risk haqqı",
      "en": "Pure premium",
      "ru": "Нетто-премия"
    },
    "text": {
      "az": "Sadə risk haqqı hesablamasında gözlənilən hadisə tezliyi gözlənilən orta zərərə vurulur. Xərclər, marja və vergilər ayrıca nəzərə alınır.",
      "en": "A simple pure premium is expected frequency times expected severity. Expenses, margins and taxes are separate.",
      "ru": "Простая нетто-премия равна ожидаемой частоте, умноженной на средний убыток. Расходы, маржа и налоги учитываются отдельно."
    },
    "terms": "pure premium risk haqqı нетто тариф",
    "source": "general",
    "meta": {
      "category": "actuarial",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-loss-ratio",
    "title": {
      "az": "Zərərlilik əmsalı",
      "en": "Loss ratio",
      "ru": "Коэффициент убыточности"
    },
    "text": {
      "az": "Zərərlilik əmsalı müqayisə edilən dövr üçün yaranmış zərərlərin qazanılmış sığorta haqlarına nisbəti kimi hesablana bilər. Dəqiq mühasibat tərifi göstərilməlidir.",
      "en": "A loss ratio can be calculated as incurred losses divided by earned premiums for a consistent period. State the accounting basis.",
      "ru": "Коэффициент убыточности можно рассчитать как отношение понесённых убытков к заработанной премии за сопоставимый период. Укажите метод учёта."
    },
    "terms": "loss ratio zərərli zərər коэффициент убыточность",
    "source": "general",
    "meta": {
      "category": "actuarial",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-expense-ratio",
    "title": {
      "az": "Xərc əmsalı",
      "en": "Expense ratio",
      "ru": "Коэффициент расходов"
    },
    "text": {
      "az": "Xərc əmsalı sığorta fəaliyyətinə aid xərcləri seçilmiş sığorta haqqı bazasına nisbətən ölçür. Hesablama üsulu müqayisədə eyni olmalıdır.",
      "en": "The expense ratio measures underwriting expenses relative to a chosen premium base. Use a consistent method for comparisons.",
      "ru": "Коэффициент расходов показывает отношение страховых расходов к выбранной базе премий. Метод должен быть сопоставимым."
    },
    "terms": "expense ratio xərc расходы",
    "source": "general",
    "meta": {
      "category": "actuarial",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-combined-ratio",
    "title": {
      "az": "Kombinə edilmiş əmsal",
      "en": "Combined ratio",
      "ru": "Комбинированный коэффициент"
    },
    "text": {
      "az": "Kombinə edilmiş əmsal uyğun metodologiyada zərərlilik və xərc əmsallarının cəmidir. İnvestisiya gəlirləri bu göstəricinin birbaşa tərkibi deyil.",
      "en": "The combined ratio adds loss and expense ratios on a compatible basis; investment returns are not a direct component.",
      "ru": "Комбинированный коэффициент — сумма коэффициентов убытков и расходов на согласованной основе; инвестиционный доход напрямую не входит."
    },
    "terms": "combined ratio kombinə combined комбинированный",
    "source": "general",
    "meta": {
      "category": "actuarial",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-earned-premium",
    "title": {
      "az": "Qazanılmış sığorta haqqı",
      "en": "Earned premium",
      "ru": "Заработанная премия"
    },
    "text": {
      "az": "Qazanılmış haqq artıq keçmiş təminat dövrünə aid edilən sığorta haqqıdır. Ödənişin alınması ilə eyni vaxtda tam qazanılması şərt deyil.",
      "en": "Earned premium is allocated to coverage already provided. Receipt of payment does not necessarily mean all premium is earned.",
      "ru": "Заработанная премия относится к уже предоставленному покрытию. Получение денег не означает, что вся премия заработана."
    },
    "terms": "earned premium qazanılmış заработанная",
    "source": "general",
    "meta": {
      "category": "accounting",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-written-premium",
    "title": {
      "az": "Yazılmış sığorta haqqı",
      "en": "Written premium",
      "ru": "Начисленная премия"
    },
    "text": {
      "az": "Yazılmış sığorta haqqı dövr ərzində bağlanmış və dəyişdirilmiş müqavilələr üzrə qeydə alınan haqq göstəricisidir. Qazanılmış və nağd alınmış haqqdan fərqlənə bilər.",
      "en": "Written premium records premiums for policies written or amended during a period. It can differ from earned or collected premium.",
      "ru": "Начисленная премия учитывает премии по заключённым или изменённым договорам за период. Она может отличаться от заработанной и полученной."
    },
    "terms": "written premium yazılmış начисленная",
    "source": "general",
    "meta": {
      "category": "accounting",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-ibnr",
    "title": {
      "az": "Bildirilməmiş zərər ehtiyatı",
      "en": "IBNR reserve",
      "ru": "Резерв произошедших незаявленных убытков"
    },
    "text": {
      "az": "IBNR artıq baş vermiş, lakin hesabat tarixində sığortaçıya bildirilməmiş zərərlər üzrə qiymətləndirmədir. Metod məlumat və mühasibat qaydalarından asılıdır.",
      "en": "IBNR estimates losses already incurred but not reported by the reporting date. Methods depend on data and accounting rules.",
      "ru": "IBNR оценивает убытки, уже произошедшие, но не заявленные к отчётной дате. Метод зависит от данных и правил учёта."
    },
    "terms": "ibnr reserve ehtiyat рпну резерв",
    "source": "general",
    "meta": {
      "category": "accounting",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-case-reserve",
    "title": {
      "az": "Bildirilmiş hadisə üzrə ehtiyat",
      "en": "Case reserve",
      "ru": "Резерв заявленного убытка"
    },
    "text": {
      "az": "Case reserve məlum hadisə üzrə gələcək ödənişlərə dair qiymətləndirmədir. Yeni sənədlər və qiymətləndirmə ilə dəyişə bilər.",
      "en": "A case reserve estimates future payments on a known claim and may change with new evidence.",
      "ru": "Резерв заявленного убытка — оценка будущих выплат по известному случаю, которая может меняться при поступлении данных."
    },
    "terms": "case reserve hadisə ehtiyatı заявленный резерв",
    "source": "general",
    "meta": {
      "category": "accounting",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-endorsement",
    "title": {
      "az": "Müqaviləyə əlavə",
      "en": "Policy endorsement",
      "ru": "Дополнение к полису"
    },
    "text": {
      "az": "Endorsement sığorta müqaviləsinin şərtlərini dəyişdirən əlavə sənəddir. Dəyişikliklərin qüvvəyə minmə tarixini yoxlamaq vacibdir.",
      "en": "An endorsement amends policy terms. Check when the amendment becomes effective.",
      "ru": "Дополнение изменяет условия полиса. Важно проверить дату вступления изменений в силу."
    },
    "terms": "endorsement rider əlavə дополнение",
    "source": "general",
    "meta": {
      "category": "policy",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-sublimit",
    "title": {
      "az": "Alt limit",
      "en": "Sublimit",
      "ru": "Сублимит"
    },
    "text": {
      "az": "Alt limit ümumi limit daxilində müəyyən risk və ya xərc kateqoriyasına tətbiq edilən daha aşağı həddir.",
      "en": "A sublimit is a smaller cap for a particular risk or expense within an overall limit.",
      "ru": "Сублимит — меньший предел для отдельного риска или расхода внутри общего лимита."
    },
    "terms": "sublimit alt limit сублимит",
    "source": "general",
    "meta": {
      "category": "policy",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-aggregate-limit",
    "title": {
      "az": "Dövr üzrə ümumi limit",
      "en": "Aggregate limit",
      "ru": "Совокупный лимит"
    },
    "text": {
      "az": "Ümumi limit müqavilədə göstərilən dövr və hadisələr qrupu üzrə ödənişlərin toplam həddi ola bilər. Hər hadisə üçün ayrıca limitlə qarışdırılmamalıdır.",
      "en": "An aggregate limit caps total payments for a defined period or group of claims. It differs from a per-occurrence limit.",
      "ru": "Совокупный лимит ограничивает общую сумму выплат за период или группу случаев. Он отличается от лимита на один случай."
    },
    "terms": "aggregate limit toplam совокупный",
    "source": "general",
    "meta": {
      "category": "policy",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-claims-made",
    "title": {
      "az": "Tələb əsasında təminat",
      "en": "Claims-made coverage",
      "ru": "Покрытие по заявленным требованиям"
    },
    "text": {
      "az": "Claims-made məsuliyyət müqaviləsində tələbin bildirildiyi vaxt və digər şərtlər təminat üçün əhəmiyyətlidir. Retroaktiv tarix və bildiriş müddətinə baxılmalıdır.",
      "en": "Claims-made liability coverage depends on the timing of the claim and other policy conditions. Check retroactive dates and reporting periods.",
      "ru": "При покрытии claims-made важны сроки предъявления требования и другие условия. Проверяйте ретроактивную дату и период уведомления."
    },
    "terms": "claims made retroaktiv ретроактивный",
    "source": "general",
    "meta": {
      "category": "policy",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-occurrence",
    "title": {
      "az": "Hadisə əsasında təminat",
      "en": "Occurrence-based coverage",
      "ru": "Покрытие по факту события"
    },
    "text": {
      "az": "Hadisə əsasında məsuliyyət təminatında zərər hadisəsinin müqavilə müddətində baş verməsi əsas meyarlardan biridir. Digər şərtlər də tətbiq edilir.",
      "en": "Occurrence-based liability coverage generally focuses on when the event occurred; other policy conditions still apply.",
      "ru": "Покрытие по факту события обычно учитывает момент происшествия; действуют и другие условия полиса."
    },
    "terms": "occurrence hadisə vaxtı событие",
    "source": "general",
    "meta": {
      "category": "policy",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-subrogation",
    "title": {
      "az": "Subroqasiya",
      "en": "Subrogation",
      "ru": "Суброгация"
    },
    "text": {
      "az": "Subroqasiya müəyyən şərtlər daxilində sığortaçının ödəniş etdikdən sonra zərərə görə məsul tərəfə qarşı tələb hüququndan istifadə etməsidir. Hüquqi şərtlər ölkəyə görə dəyişir.",
      "en": "Subrogation may allow an insurer that paid a loss to pursue a responsible third party. Legal requirements vary.",
      "ru": "Суброгация может позволить страховщику после выплаты предъявить требование ответственному лицу. Правила зависят от законодательства."
    },
    "terms": "subroqasiya subrogation суброгация",
    "source": "general",
    "meta": {
      "category": "claims",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-salvage",
    "title": {
      "az": "Qalıq dəyəri",
      "en": "Salvage value",
      "ru": "Остаточная стоимость"
    },
    "text": {
      "az": "Zədələnmiş əmlakın qalan iqtisadi dəyəri zərərin qiymətləndirilməsində nəzərə alına bilər. Kimə aid olması müqavilə və hüquqi qaydalardan asılıdır.",
      "en": "Remaining economic value of damaged property may affect loss assessment. Ownership depends on policy and applicable rules.",
      "ru": "Остаточная экономическая стоимость повреждённого имущества может учитываться при оценке убытка. Право собственности зависит от условий и правил."
    },
    "terms": "salvage qalıq остаточная",
    "source": "general",
    "meta": {
      "category": "claims",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-adjuster",
    "title": {
      "az": "Zərər qiymətləndiricisi",
      "en": "Loss adjuster",
      "ru": "Оценщик убытков"
    },
    "text": {
      "az": "Zərər qiymətləndiricisi hadisənin faktlarını və zərərin həcmini araşdırır. Qiymətləndirmə özü avtomatik ödəniş zəmanəti deyil.",
      "en": "A loss adjuster investigates facts and assesses damage. An assessment alone does not guarantee payment.",
      "ru": "Оценщик исследует обстоятельства и размер ущерба. Оценка сама по себе не гарантирует выплату."
    },
    "terms": "adjuster assessor qiymətləndirici оценщик",
    "source": "general",
    "meta": {
      "category": "claims",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-proof-loss",
    "title": {
      "az": "Zərərin təsdiqləyici sənədləri",
      "en": "Proof of loss",
      "ru": "Подтверждение убытка"
    },
    "text": {
      "az": "Hadisənin tarixi, təsviri, zərəri göstərən sənədlər və tələb olunan sübutlar iddianın qiymətləndirilməsinə kömək edir. Dəqiq siyahı məhsula görə dəyişir.",
      "en": "Dates, descriptions and relevant evidence help assess a claim. Required documents differ by product.",
      "ru": "Дата, описание и подтверждающие документы помогают оценить убыток. Требуемый перечень зависит от продукта."
    },
    "terms": "proof loss sübut sənəd подтверждение",
    "source": "general",
    "meta": {
      "category": "claims",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-total-loss",
    "title": {
      "az": "Tam zərər",
      "en": "Total loss",
      "ru": "Полная гибель имущества"
    },
    "text": {
      "az": "Tam zərər anlayışı əmlakın bərpasının mümkün olmaması və ya müəyyən meyarlara görə iqtisadi cəhətdən səmərəsiz olması ilə bağlıdır. Meyarlar müqavilədən asılıdır.",
      "en": "Total loss refers to property that cannot be restored or is uneconomic to repair under applicable criteria. Thresholds depend on the policy.",
      "ru": "Полная гибель относится к невозможности или экономической нецелесообразности восстановления по установленным критериям. Порог зависит от договора."
    },
    "terms": "total loss tam zərər полная гибель",
    "source": "general",
    "meta": {
      "category": "motor",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-replacement-cost",
    "title": {
      "az": "Əvəzləmə dəyəri",
      "en": "Replacement cost",
      "ru": "Восстановительная стоимость"
    },
    "text": {
      "az": "Əvəzləmə dəyəri zədələnən əmlakı oxşar funksional əmlakla əvəz etmək və ya bərpa etmək üçün lazım olan məbləğdir. Ödəniş bazası müqavilədə müəyyən edilir.",
      "en": "Replacement cost estimates the cost of replacing or restoring property of comparable function. The policy determines settlement basis.",
      "ru": "Восстановительная стоимость оценивает затраты на замену или восстановление аналогичного имущества. База выплаты определяется договором."
    },
    "terms": "replacement cost əvəzləmə восстановительная",
    "source": "general",
    "meta": {
      "category": "property",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-depreciation",
    "title": {
      "az": "Köhnəlmə",
      "en": "Depreciation",
      "ru": "Износ"
    },
    "text": {
      "az": "Köhnəlmə əmlakın yaş, istifadə və vəziyyətə görə dəyər azalmasıdır. Bəzi ödəniş metodlarında nəzərə alınır.",
      "en": "Depreciation is a decline in property value due to age, use or condition. Some settlement methods account for it.",
      "ru": "Износ — уменьшение стоимости из-за возраста, использования или состояния. Он учитывается при некоторых методах выплаты."
    },
    "terms": "depreciation köhnəlmə amortizasiya износ",
    "source": "general",
    "meta": {
      "category": "property",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-stock-insurance",
    "title": {
      "az": "Mal ehtiyatlarının sığortası",
      "en": "Stock insurance",
      "ru": "Страхование товарных запасов"
    },
    "text": {
      "az": "Mal ehtiyatları üçün təminat anbardakı və ya satış yerindəki malların müəyyən risklərdən zərər görməsini əhatə edə bilər. Dəyər və saxlama şərtləri yoxlanmalıdır.",
      "en": "Stock insurance may cover goods held at a warehouse or retail location against specified risks. Check valuation and storage conditions.",
      "ru": "Страхование запасов может покрывать товары на складе или в магазине от оговорённых рисков. Проверяйте оценку и условия хранения."
    },
    "terms": "stock inventory anbar mal запас склад",
    "source": "general",
    "meta": {
      "category": "property",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-equipment-breakdown",
    "title": {
      "az": "Avadanlığın sıradan çıxması",
      "en": "Equipment breakdown insurance",
      "ru": "Страхование поломки оборудования"
    },
    "text": {
      "az": "Avadanlıq sığortası müəyyən qəfil mexaniki və ya elektrik nasazlıqlarına təminat verə bilər. Adi köhnəlmə avtomatik əhatə edilmir.",
      "en": "Equipment breakdown cover may address specified sudden mechanical or electrical failures. Ordinary wear is not automatically covered.",
      "ru": "Покрытие поломки оборудования может относиться к оговорённым внезапным механическим или электрическим отказам. Обычный износ не покрывается автоматически."
    },
    "terms": "equipment breakdown avadanlıq поломка оборудование",
    "source": "general",
    "meta": {
      "category": "property",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-professional-liability",
    "title": {
      "az": "Peşə məsuliyyəti sığortası",
      "en": "Professional indemnity insurance",
      "ru": "Страхование профессиональной ответственности"
    },
    "text": {
      "az": "Peşə məsuliyyəti məhsulu peşəkar xidmət zamanı səhv və ya səhlənkarlıqla bağlı üçüncü şəxslərin müəyyən tələblərini əhatə edə bilər.",
      "en": "Professional indemnity may cover certain third-party claims arising from errors or negligence in professional services.",
      "ru": "Профессиональная ответственность может покрывать отдельные требования третьих лиц из-за ошибок или небрежности при оказании услуг."
    },
    "terms": "professional indemnity errors omissions peşə профессиональная",
    "source": "general",
    "meta": {
      "category": "liability",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-product-liability",
    "title": {
      "az": "Məhsul məsuliyyəti",
      "en": "Product liability insurance",
      "ru": "Страхование ответственности за продукцию"
    },
    "text": {
      "az": "Məhsul məsuliyyəti sığortası məhsulun üçüncü şəxsə vurduğu zərərə görə müəyyən məsuliyyət tələblərinə təminat verə bilər.",
      "en": "Product liability insurance may cover specified liability claims for harm caused by a product to third parties.",
      "ru": "Страхование ответственности за продукцию может покрывать определённые требования третьих лиц из-за причинённого продуктом вреда."
    },
    "terms": "product liability məhsul продукция",
    "source": "general",
    "meta": {
      "category": "liability",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-public-liability",
    "title": {
      "az": "İctimai məsuliyyət",
      "en": "Public liability insurance",
      "ru": "Страхование общей гражданской ответственности"
    },
    "text": {
      "az": "İctimai məsuliyyət məhsulu biznes fəaliyyəti ilə bağlı üçüncü şəxslərin bədən xəsarəti və ya əmlak zərəri tələblərinə müəyyən təminat verə bilər.",
      "en": "Public liability cover may address certain third-party injury or property damage claims arising from business operations.",
      "ru": "Общая гражданская ответственность может покрывать отдельные требования третьих лиц по травмам или имущественному ущербу от деятельности бизнеса."
    },
    "terms": "public liability third party ictimai общая ответственность",
    "source": "general",
    "meta": {
      "category": "liability",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-trip-cancellation",
    "title": {
      "az": "Səfərin ləğvi sığortası",
      "en": "Trip cancellation cover",
      "ru": "Страхование отмены поездки"
    },
    "text": {
      "az": "Səfərin ləğvi təminatı müqavilədə göstərilən səbəblərlə baş tutmayan səfərin geri qaytarılmayan xərclərinin bir hissəsini ödəyə bilər.",
      "en": "Trip cancellation cover may reimburse certain nonrefundable trip costs when cancellation results from covered reasons.",
      "ru": "Покрытие отмены поездки может возместить отдельные невозвратные расходы при отмене по предусмотренным причинам."
    },
    "terms": "trip cancellation səfər ləğv отмена поездки",
    "source": "general",
    "meta": {
      "category": "travel",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-baggage",
    "title": {
      "az": "Baqaj sığortası",
      "en": "Baggage insurance",
      "ru": "Страхование багажа"
    },
    "text": {
      "az": "Baqaj təminatı səfərdə baqajın itməsi və ya zədələnməsinə dair müəyyən riskləri əhatə edə bilər. Qiymətli əşyalar üçün fərqli limitlər ola bilər.",
      "en": "Baggage cover may address specified loss or damage during travel. Valuables may have separate limits.",
      "ru": "Покрытие багажа может относиться к оговорённой утрате или повреждению в поездке. Для ценностей могут действовать отдельные лимиты."
    },
    "terms": "baggage luggage baqaj багаж",
    "source": "general",
    "meta": {
      "category": "travel",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-assistance",
    "title": {
      "az": "Assistance xidməti",
      "en": "Travel assistance",
      "ru": "Ассистанс в поездке"
    },
    "text": {
      "az": "Assistance səyahət zamanı yardımın koordinasiyası xidmətidir. Xidmətin təşkili və xərclərin sığorta ilə qarşılanması eyni anlayış deyil.",
      "en": "Travel assistance coordinates support during a trip. Arranging help and paying costs under insurance are distinct.",
      "ru": "Ассистанс координирует помощь в поездке. Организация помощи и оплата расходов по страховке — разные вещи."
    },
    "terms": "assistance assistans yardım ассистанс",
    "source": "general",
    "meta": {
      "category": "travel",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-copayment",
    "title": {
      "az": "Müştərək ödəniş",
      "en": "Copayment",
      "ru": "Фиксированная доплата"
    },
    "text": {
      "az": "Copayment tibbi xidmət üzrə müqavilədə göstərilən sabit müştəri ödənişi ola bilər. Faizlə hesablanan coinsurance ilə eyni deyil.",
      "en": "A copayment may be a fixed customer charge for a covered healthcare service; it differs from percentage-based coinsurance.",
      "ru": "Фиксированная доплата — установленная сумма пациента за услугу; отличается от процентного участия в расходах."
    },
    "terms": "copay copayment müştərək доплата",
    "source": "general",
    "meta": {
      "category": "health",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-coinsurance",
    "title": {
      "az": "Faizlə xərc paylaşımı",
      "en": "Coinsurance cost sharing",
      "ru": "Процентное участие в расходах"
    },
    "text": {
      "az": "Tibbi sığortada coinsurance müəyyən uyğun xərclərin müqavilədə göstərilən faiz üzrə bölüşdürülməsidir. Başqa sığorta kontekstlərində bu termin fərqli məna daşıya bilər.",
      "en": "In health insurance, coinsurance is percentage sharing of eligible costs. The term may mean something different in other insurance contexts.",
      "ru": "В медицинском страховании coinsurance означает распределение допустимых расходов в процентах. В других контекстах термин может означать другое."
    },
    "terms": "coinsurance faiz процент",
    "source": "general",
    "meta": {
      "category": "health",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-preauthorization",
    "title": {
      "az": "Öncədən razılıq",
      "en": "Prior authorization",
      "ru": "Предварительное согласование"
    },
    "text": {
      "az": "Bəzi tibbi xidmətlər üçün sığortaçıdan əvvəlcədən razılıq tələb oluna bilər. Razılıq bütün xərclərin mütləq ödənilməsi demək deyil.",
      "en": "Certain health services may require prior approval. Approval does not guarantee payment of every expense.",
      "ru": "Для отдельных медицинских услуг может требоваться предварительное согласование. Оно не гарантирует оплату всех расходов."
    },
    "terms": "prior authorization preauthorization razılıq согласование",
    "source": "general",
    "meta": {
      "category": "health",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-term-life",
    "title": {
      "az": "Müddətli həyat sığortası",
      "en": "Term life insurance",
      "ru": "Срочное страхование жизни"
    },
    "text": {
      "az": "Müddətli həyat sığortası müəyyən müddət ərzində müqavilədə göstərilən həyat riskinə təminat verir. Yığım komponenti avtomatik mövcud deyil.",
      "en": "Term life insurance covers a specified life risk for a defined period. It does not automatically include savings.",
      "ru": "Срочное страхование жизни покрывает оговорённый риск в течение срока. Накопительная составляющая не обязательна."
    },
    "terms": "term life müddətli срочное",
    "source": "general",
    "meta": {
      "category": "life",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-annuity",
    "title": {
      "az": "Annuitet",
      "en": "Annuity",
      "ru": "Аннуитет"
    },
    "text": {
      "az": "Annuitet müqavilə şərtlərinə uyğun dövri ödənişlərin həyata keçirildiyi maliyyə məhsulu ola bilər. Zəmanətlər, müddət və risklər ayrıca yoxlanmalıdır.",
      "en": "An annuity may provide periodic payments under contract terms. Check guarantees, duration and risks separately.",
      "ru": "Аннуитет может предусматривать периодические выплаты по договору. Отдельно проверяйте гарантии, срок и риски."
    },
    "terms": "annuity annuitet аннуитет",
    "source": "general",
    "meta": {
      "category": "life",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-treaty",
    "title": {
      "az": "Müqaviləli təkrarsığorta",
      "en": "Treaty reinsurance",
      "ru": "Облигаторное перестрахование"
    },
    "text": {
      "az": "Müqaviləli təkrarsığorta əvvəlcədən müəyyən edilmiş risk portfelinin şərtlərə uyğun ötürülməsinə imkan verir. Ayrı riskin ayrıca razılaşdırılmasından fərqlənir.",
      "en": "Treaty reinsurance transfers a defined portfolio of risks under pre-agreed conditions, rather than negotiating each risk separately.",
      "ru": "Облигаторное перестрахование передаёт определённый портфель на заранее согласованных условиях, а не через отдельные переговоры по каждому риску."
    },
    "terms": "treaty təkrarsığorta облигаторное",
    "source": "general",
    "meta": {
      "category": "reinsurance",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-facultative",
    "title": {
      "az": "Fakültativ təkrarsığorta",
      "en": "Facultative reinsurance",
      "ru": "Факультативное перестрахование"
    },
    "text": {
      "az": "Fakültativ təkrarsığortada konkret risk ayrıca təklif olunur və qəbul edilməsi ayrıca razılaşdırılır.",
      "en": "Facultative reinsurance involves separately offering and accepting a particular risk.",
      "ru": "Факультативное перестрахование предполагает отдельное предложение и согласование конкретного риска."
    },
    "terms": "facultative fakultativ факултативное факультативное",
    "source": "general",
    "meta": {
      "category": "reinsurance",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-quota-share",
    "title": {
      "az": "Proporsional kvota təkrarsığortası",
      "en": "Quota share reinsurance",
      "ru": "Квотное перестрахование"
    },
    "text": {
      "az": "Kvota təkrarsığortasında müqavilədə müəyyən edilən nisbətdə risk və sığorta haqqı paylaşılır. Xərclər və komissiyalar müqavilədən asılıdır.",
      "en": "Quota share reinsurance shares risk and premium in an agreed proportion; expenses and commissions depend on the agreement.",
      "ru": "Квотное перестрахование распределяет риск и премию в согласованной пропорции; расходы и комиссии зависят от договора."
    },
    "terms": "quota share kvota квотное",
    "source": "general",
    "meta": {
      "category": "reinsurance",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-excess-loss",
    "title": {
      "az": "Zərər həddindən artıq təkrarsığorta",
      "en": "Excess of loss reinsurance",
      "ru": "Перестрахование эксцедента убытка"
    },
    "text": {
      "az": "Bu təkrarsığorta növündə müəyyən həddi aşan uyğun zərər müqavilə limiti daxilində təkrarsığortaçıya ötürülə bilər.",
      "en": "Excess of loss reinsurance may transfer eligible losses above an agreed retention up to a contract limit.",
      "ru": "Перестрахование эксцедента убытка может покрывать допустимый убыток сверх собственного удержания до договорного лимита."
    },
    "terms": "excess loss xol эксцедент",
    "source": "general",
    "meta": {
      "category": "reinsurance",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-retention",
    "title": {
      "az": "Özündə saxlanılan risk",
      "en": "Retention",
      "ru": "Собственное удержание"
    },
    "text": {
      "az": "Retention sığortaçının təkrarsığortaya ötürməyib öz üzərində saxladığı risk hissəsidir. Ölçü müqavilə quruluşundan asılıdır.",
      "en": "Retention is the portion of risk an insurer keeps rather than ceding to a reinsurer. Its measure depends on contract structure.",
      "ru": "Собственное удержание — часть риска, оставляемая страховщиком у себя; размер зависит от структуры договора."
    },
    "terms": "retention retained удержание",
    "source": "general",
    "meta": {
      "category": "reinsurance",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-catastrophe",
    "title": {
      "az": "Fəlakət riskinin yığılması",
      "en": "Catastrophe accumulation",
      "ru": "Кумуляция катастрофического риска"
    },
    "text": {
      "az": "Eyni hadisə çoxsaylı müqavilələrə təsir edə bilər. Portfel üzrə coğrafi və risk konsentrasiyasını ölçmək bu yığılmanı anlamağa kömək edir.",
      "en": "A single event can affect many policies. Geographic and risk concentration measures help assess accumulation.",
      "ru": "Одно событие может затронуть множество полисов. Оценка географической и иной концентрации помогает понять кумуляцию."
    },
    "terms": "catastrophe accumulation konsentrasiya кумуляция",
    "source": "general",
    "meta": {
      "category": "risk-management",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-stress-testing",
    "title": {
      "az": "Stress testi",
      "en": "Insurance stress testing",
      "ru": "Стресс-тестирование страховщика"
    },
    "text": {
      "az": "Stress testi ağır, lakin seçilmiş ssenarilərdə portfelin və kapitalın necə dəyişə biləcəyini qiymətləndirir. Bu, gələcək hadisənin proqnozu deyil.",
      "en": "Stress testing evaluates portfolio and capital behavior under selected adverse scenarios; it is not a prediction.",
      "ru": "Стресс-тест оценивает поведение портфеля и капитала в выбранных неблагоприятных сценариях, а не предсказывает будущее."
    },
    "terms": "stress test ssenari стресс тест",
    "source": "general",
    "meta": {
      "category": "risk-management",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-adverse-selection",
    "title": {
      "az": "Mənfi seçim",
      "en": "Adverse selection",
      "ru": "Неблагоприятный отбор"
    },
    "text": {
      "az": "Mənfi seçim risk səviyyəsi fərqli olan şəxslərin sığortaya qoşulma ehtimalının fərqlənməsi ilə portfelin tərkibinə təsir edə bilər.",
      "en": "Adverse selection can change a portfolio when people with different risk levels have different propensities to obtain insurance.",
      "ru": "Неблагоприятный отбор меняет портфель, когда лица с разным риском имеют разную склонность приобретать страховку."
    },
    "terms": "adverse selection mənfi seçim неблагоприятный",
    "source": "general",
    "meta": {
      "category": "risk-management",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-moral-hazard",
    "title": {
      "az": "Davranış riski",
      "en": "Moral hazard",
      "ru": "Моральный риск"
    },
    "text": {
      "az": "Davranış riski təminat mövcud olduqda riskə münasibətin dəyişməsi ehtimalını ifadə edir. Bu anlayış konkret müştərinin dürüstlüyünə dair nəticə deyil.",
      "en": "Moral hazard describes possible changes in risk-related behavior after coverage is obtained. It is not a conclusion about an individual's honesty.",
      "ru": "Моральный риск описывает возможное изменение поведения после получения покрытия, а не вывод о честности конкретного клиента."
    },
    "terms": "moral hazard davranış моральный риск",
    "source": "general",
    "meta": {
      "category": "risk-management",
      "reviewedOn": "2026-12-10",
      "kind": "educational-note"
    }
  },
  {
    "id": "v9-policy-check-date",
    "title": {
      "az": "İcbari avtomobil müqaviləsinin tarix üzrə yoxlanılması",
      "en": "Checking compulsory motor policy status by date",
      "ru": "Проверка статуса обязательного автополиса на дату"
    },
    "text": {
      "az": "İSB-nin yoxlama xidməti avtomobilin qeydiyyat nişanı və ya müqavilə nömrəsi ilə hadisə tarixində müqavilənin qüvvədə olub-olmadığını yoxlamağa imkan verir. InsureFlow bu real yoxlamanı özü aparmır.",
      "en": "The ISB checker accepts a vehicle plate or contract number and incident date to check policy status for that date. InsureFlow does not perform this live check.",
      "ru": "Сервис ИСБ позволяет проверить статус договора на дату происшествия по номеру автомобиля или договора. InsureFlow не выполняет реальную проверку."
    },
    "terms": "isb yoxla status tarix check date проверка дата",
    "source": "official",
    "meta": {
      "category": "az-official",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "isb-check",
      "publisher": "İcbari Sığorta Bürosu",
      "section": "Policy status checker",
      "version": "web page; version not specified",
      "sourceLanguage": "az"
    },
    "url": "https://isb.az/az/insurance/check"
  },
  {
    "id": "v9-property-check-doc",
    "title": {
      "az": "Daşınmaz əmlak müqaviləsinin sənədlə yoxlanılması",
      "en": "Checking a compulsory property policy",
      "ru": "Проверка обязательного полиса недвижимости"
    },
    "text": {
      "az": "İSB-nin izahına görə daşınmaz əmlak müqaviləsini əmlakı identifikasiya edən və müqavilədə göstərilən digər sənədin nömrəsi ilə də yoxlamaq mümkündür. Real məlumatı rəsmi xidmətdə yoxla.",
      "en": "ISB explains that a compulsory property policy can also be checked using the number of another identifying document recorded in the contract. Use the official service for real records.",
      "ru": "ИСБ поясняет, что договор недвижимости можно проверить и по номеру другого идентифицирующего документа, указанного в договоре. Реальные сведения проверяйте официально."
    },
    "terms": "isb əmlak müqavilə sənəd property check недвижимость проверка",
    "source": "official",
    "meta": {
      "category": "az-official",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "isb-check",
      "publisher": "İcbari Sığorta Bürosu",
      "section": "Policy status checker",
      "version": "web page; version not specified",
      "sourceLanguage": "az"
    },
    "url": "https://isb.az/az/insurance/check"
  },
  {
    "id": "v9-motor-third-party",
    "title": {
      "az": "İcbari avtomobil sığortasında üçüncü şəxs",
      "en": "Third-party motor liability in Azerbaijan",
      "ru": "Третьи лица в обязательном автостраховании Азербайджана"
    },
    "text": {
      "az": "İSB bu məhsulu nəqliyyat vasitəsindən istifadə nəticəsində üçüncü şəxslərin sağlamlığına və əmlakına dəyən zərərə görə məsuliyyətlə əlaqələndirir. Öz avtomobilinin zərəri üçün ayrıca təminatı yoxlamaq lazımdır.",
      "en": "ISB describes the product in terms of liability for injury or property damage to third parties arising from vehicle use. Check separate cover for damage to one's own vehicle.",
      "ru": "ИСБ связывает этот продукт с ответственностью за вред здоровью или имуществу третьих лиц при использовании автомобиля. Покрытие собственного автомобиля проверяется отдельно."
    },
    "terms": "icbari avtomobil avsmmis third party осаго третьи лица",
    "source": "official",
    "meta": {
      "category": "az-official",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "isb-motor",
      "publisher": "İcbari Sığorta Bürosu",
      "section": "Third-party motor liability",
      "version": "web page; version not specified",
      "sourceLanguage": "az"
    },
    "url": "https://isb.az/az/sigorta-novleri/avtoneqliyyat-vasitesi-sahiblerinin-mulki-mesuliyyetinin-icbari-sigortasi"
  },
  {
    "id": "v9-property-purpose",
    "title": {
      "az": "İcbari daşınmaz əmlak sığortasının məqsədi",
      "en": "Purpose of compulsory property insurance",
      "ru": "Цель обязательного страхования недвижимости"
    },
    "text": {
      "az": "İSB-nin məhsul izahı daşınmaz əmlakın yanğın və digər nəzərdə tutulmuş hadisələr nəticəsində zədələnməsi və itkisi ilə bağlı zərərin qarşılanmasına yönəlir. Dəqiq şərtlər aktual qaydalardan asılıdır.",
      "en": "ISB describes the product as addressing property damage or loss from fire and other specified events. Current rules determine exact conditions.",
      "ru": "ИСБ описывает продукт как возмещение ущерба недвижимости от пожара и иных предусмотренных событий. Точные условия определяются актуальными правилами."
    },
    "terms": "daşınmaz icbari yanğın property compulsory недвижимость пожар",
    "source": "official",
    "meta": {
      "category": "az-official",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "isb-property",
      "publisher": "İcbari Sığorta Bürosu",
      "section": "Purpose of compulsory property insurance",
      "version": "web page; version not specified",
      "sourceLanguage": "az"
    },
    "url": "https://isb.az/index.php/az/sigorta-novleri/dasinmaz-emlakin-icbari-sigortasi"
  },
  {
    "id": "v9-property-operation-liability",
    "title": {
      "az": "Daşınmaz əmlakın istismarı üzrə məsuliyyət",
      "en": "Compulsory liability arising from property operation",
      "ru": "Обязательная ответственность при эксплуатации недвижимости"
    },
    "text": {
      "az": "İSB bu növü əmlakın istismarı ilə əlaqəli üçüncü şəxslərə vurulan zərərə görə məsuliyyət təminatı kimi izah edir. Əmlakın öz zərərinin sığortası ayrı məhsuldur.",
      "en": "ISB describes this product as liability cover for harm to third parties connected with property operation. Cover for damage to the property itself is separate.",
      "ru": "ИСБ описывает этот продукт как покрытие ответственности за вред третьим лицам при эксплуатации недвижимости. Покрытие самого имущества — отдельный продукт."
    },
    "terms": "istismar demmis liability operation эксплуатация",
    "source": "official",
    "meta": {
      "category": "az-official",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "isb-operation",
      "publisher": "İcbari Sığorta Bürosu",
      "section": "Property operation liability",
      "version": "web page; version not specified",
      "sourceLanguage": "az"
    },
    "url": "https://isb.az/az/sigorta-novleri/dasinmaz-emlakin-istismari-ile-bagli-mulki-mesuliyyetin-icbari-sigortasi"
  },
  {
    "id": "v9-incident-guidance",
    "title": {
      "az": "Sığorta hadisəsi zamanı rəsmi təlimat",
      "en": "Official insurance incident guidance",
      "ru": "Официальные инструкции при страховом случае"
    },
    "text": {
      "az": "İSB hadisə zamanı davranış barədə təlimatları icbari sığorta növünə görə ayrı təqdim edir. Konkret hadisədə uyğun təlimatı və sığortaçının aktual tələblərini yoxlamaq lazımdır.",
      "en": "ISB provides separate incident guidance for different compulsory products. Consult the relevant instructions and current insurer requirements.",
      "ru": "ИСБ публикует отдельные инструкции для разных обязательных продуктов. Проверяйте подходящую инструкцию и актуальные требования страховщика."
    },
    "terms": "hadisə nə etməli incident guidance что делать",
    "source": "official",
    "meta": {
      "category": "az-official",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "isb-incident",
      "publisher": "İcbari Sığorta Bürosu",
      "section": "Incident guidance",
      "version": "web page; version not specified",
      "sourceLanguage": "az"
    },
    "url": "https://isb.az/az/faydali-melumatlar/sigorta-hadisesi-bas-vererse-ne-etmeli"
  },
  {
    "id": "v9-law-product",
    "title": {
      "az": "Sığorta sinfi və sığorta növü",
      "en": "Insurance class and product in Azerbaijani law",
      "ru": "Класс и вид страхования в праве Азербайджана"
    },
    "text": {
      "az": "Sığorta fəaliyyəti haqqında Qanunun 16-cı maddəsi sığorta növünü bir və ya bir neçə sığorta sinfi əsasında təklif olunan məhsulla əlaqələndirir. Hüquqi tətbiq üçün aktual mətnə baxılmalıdır.",
      "en": "Article 16 of the Law on Insurance Activity links an insurance product to one or more insurance classes. Consult the current legal text for application.",
      "ru": "Статья 16 закона о страховой деятельности связывает страховой продукт с одним или несколькими классами. Для применения проверяйте актуальный текст."
    },
    "terms": "qanun maddə 16 sinif class статья класс",
    "source": "official",
    "meta": {
      "category": "az-official",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "cbar-law",
      "publisher": "Azərbaycan Respublikasının Mərkəzi Bankı",
      "section": "Article 16; verify current consolidated text",
      "version": "web page; version not specified",
      "sourceLanguage": "az"
    },
    "url": "https://www.cbar.az/law-130/law-no-519-iiiq?language=az"
  },
  {
    "id": "v9-law-permission",
    "title": {
      "az": "Sığorta növü üzrə icazə",
      "en": "Permission for an insurance product",
      "ru": "Разрешение на вид страхования"
    },
    "text": {
      "az": "Qanunun 16.2-ci maddəsində müvafiq sığorta növü üzrə müqavilə bağlamaq üçün nəzarət orqanından icazə alınması nəzərdə tutulur. Konkret şirkətin cari icazəsini ayrıca yoxlamaq lazımdır.",
      "en": "Article 16.2 addresses supervisory permission before concluding contracts for a product. Verify an insurer's current authorization separately.",
      "ru": "Статья 16.2 предусматривает разрешение надзорного органа для заключения договоров соответствующего вида. Актуальное разрешение компании проверяется отдельно."
    },
    "terms": "icazə lisenziya permission authorization разрешение",
    "source": "official",
    "meta": {
      "category": "az-official",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "cbar-law",
      "publisher": "Azərbaycan Respublikasının Mərkəzi Bankı",
      "section": "Article 16; verify current consolidated text",
      "version": "web page; version not specified",
      "sourceLanguage": "az"
    },
    "url": "https://www.cbar.az/law-130/law-no-519-iiiq?language=az"
  },
  {
    "id": "v9-icp-framework",
    "title": {
      "az": "IAIS sığorta nəzarəti prinsipləri",
      "en": "IAIS Insurance Core Principles",
      "ru": "Основные принципы страхового надзора IAIS"
    },
    "text": {
      "az": "IAIS-in ICP çərçivəsi sığorta nəzarəti üçün beynəlxalq prinsiplər, standartlar və izahlar təqdim edir. Azərbaycan qanunvericiliyinin birbaşa əvəzi deyil.",
      "en": "IAIS ICPs provide an international framework of principles, standards and guidance for insurance supervision. They do not replace Azerbaijani law.",
      "ru": "ICP IAIS — международная система принципов, стандартов и рекомендаций страхового надзора. Она не заменяет законодательство Азербайджана."
    },
    "terms": "iais icp supervision nəzarət надзор",
    "source": "official",
    "meta": {
      "category": "international",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "iais-icp",
      "publisher": "IAIS",
      "section": "ICPs and ComFrame overview",
      "version": "web page; version not specified",
      "sourceLanguage": "en"
    },
    "url": "https://www.iais.org/activities-topics/standard-setting/icps-and-comframe/"
  },
  {
    "id": "v9-icp-comframe",
    "title": {
      "az": "ComFrame çərçivəsi",
      "en": "ComFrame",
      "ru": "Рамочная система ComFrame"
    },
    "text": {
      "az": "ComFrame beynəlxalq fəaliyyət göstərən sığorta qruplarının nəzarətinə aid IAIS çərçivəsidir. Konkret ölkənin hüquqi tələbləri ayrıca nəzərə alınmalıdır.",
      "en": "ComFrame is the IAIS framework for supervision of internationally active insurance groups. National legal requirements remain separate.",
      "ru": "ComFrame — система IAIS для надзора за международными страховыми группами. Национальные правовые требования рассматриваются отдельно."
    },
    "terms": "comframe iaig beynəlxalq qrup международные группы",
    "source": "official",
    "meta": {
      "category": "international",
      "reviewedOn": "2026-12-10",
      "kind": "source-summary",
      "sourceId": "iais-icp",
      "publisher": "IAIS",
      "section": "ICPs and ComFrame overview",
      "version": "web page; version not specified",
      "sourceLanguage": "en"
    },
    "url": "https://www.iais.org/activities-topics/standard-setting/icps-and-comframe/"
  }
]
// V9_SUPPLEMENT_END
const v91Notes: Record<string, Entry['text']> = {"deductible": {"az": "Franşiza müqavilə şərtlərinə görə zərərin sığortalının üzərində qalan hissəsi və ya ödəniş üçün həddir. Tədris nümunəsi: şərtsiz franşizada 1 000 AZN təmin olunan zərərdən 200 AZN çıxılır, ödəniş 800 AZN olur. Şərtli franşizada zərər müqavilədəki həddi aşmadıqda ödəniş verilmir, həddi aşdıqda isə franşiza çıxılmadan təmin olunan zərər ödənilə bilər (eyni nümunədə 1 000 AZN). Sabit məbləğ və faizlə müəyyən edilən franşizalar da mövcuddur. Real ödəniş müqavilə şərtlərindən, limitlərdən və istisnalardan asılıdır.", "en": "A deductible is the part of a loss retained by the insured or a threshold for payment under the contract. Educational example: with an unconditional deductible of AZN 200 and a covered loss of AZN 1,000, payment is AZN 800. With a conditional deductible (franchise), losses at or below the threshold are not paid; above it, the covered loss may be paid without deducting the threshold (AZN 1,000 in this example). Deductibles may be fixed amounts or percentages. Actual payments depend on policy terms, limits and exclusions.", "ru": "Франшиза — часть убытка за счёт страхователя или порог выплаты по договору. Учебный пример: при безусловной франшизе 200 AZN и покрываемом убытке 1 000 AZN выплата равна 800 AZN. При условной франшизе убыток на уровне порога или ниже не оплачивается; выше порога покрываемый убыток может возмещаться без вычета франшизы (1 000 AZN в примере). Франшиза может задаваться суммой или процентом. Реальная выплата зависит от условий, лимитов и исключений."}, "v9-loss-ratio": {"az": "Zərərlilik əmsalı = (yaranmış sığorta zərərləri / qazanılmış sığorta haqları) × 100%. Məsələn, eyni dövrdə 60 000 AZN yaranmış zərər və 100 000 AZN qazanılmış sığorta haqqı varsa, əmsal 60%-dir. Yaranmış zərərlər təkcə ödənilmiş zərərlərdən ibarət olmaya bilər. Müqayisədə eyni dövr və mühasibat bazasından istifadə edilməlidir.", "en": "Loss ratio = (incurred insurance losses / earned premiums) × 100%. For example, AZN 60,000 of incurred losses and AZN 100,000 of earned premiums for the same period give a 60% loss ratio. Incurred losses may include more than paid claims. Use a consistent period and accounting basis.", "ru": "Коэффициент убыточности = (понесённые страховые убытки / заработанная премия) × 100%. Например, 60 000 AZN убытков при 100 000 AZN заработанной премии за тот же период дают 60%. Понесённые убытки могут включать не только выплаченные суммы. Сравнивайте одинаковые периоды и методы учёта."}, "v9-ibnr": {"az": "IBNR baş vermiş, lakin hesabat tarixində sığortaçıya hələ bildirilməmiş zərərlər üzrə ehtiyatın qiymətləndirilməsidir. Təkrarsığorta ilə əlaqəsi: sığortaçı ümumi IBNR ehtiyatını qiymətləndirir və müqavilə ilə əhatə olunan hissə üzrə təkrarsığortaçıdan gözlənilən bərpanı ayrıca qiymətləndirə bilər. Tədris nümunəsi: ümumi IBNR 100 000 AZN, gözlənilən təkrarsığorta bərpası 30 000 AZN olarsa, sadələşdirilmiş xalis məruzqalma 70 000 AZN-dir. Faktiki məbləğ müqavilə, limitlər və uçot qaydalarından asılıdır; bu, avtomatik 30% bərpa demək deyil.", "en": "IBNR estimates reserves for losses already incurred but not reported by the reporting date. Relationship to reinsurance: the insurer estimates gross IBNR and may separately estimate expected recoveries for the portion covered by reinsurance contracts. Educational example: gross IBNR of AZN 100,000 and expected reinsurance recoveries of AZN 30,000 imply a simplified net exposure of AZN 70,000. Actual amounts depend on contracts, limits and accounting rules; a 30% recovery is not automatic.", "ru": "IBNR — оценка резерва по убыткам, которые уже произошли, но ещё не заявлены на отчётную дату. Связь с перестрахованием: страховщик оценивает валовой IBNR и может отдельно оценить ожидаемые возмещения по части, покрытой договорами перестрахования. Учебный пример: валовой IBNR 100 000 AZN и ожидаемое возмещение 30 000 AZN дают упрощённую чистую величину 70 000 AZN. Фактические суммы зависят от договоров, лимитов и правил учёта; возмещение 30% не является автоматическим."}, "v9-subrogation": {"az": "Subroqasiya müəyyən şərtlər daxilində sığortaçının ödəniş etdikdən sonra zərərə görə məsul tərəfə qarşı tələb hüququndan istifadə etməsidir. Faydası: uğurlu bərpa sığortaçının daşıdığı xalis zərəri azalda və zərərə görə məsul tərəfdən kompensasiya alınmasına imkan verə bilər. Tədris nümunəsi: sığortaçı 1 000 AZN ödəyib məsul tərəfdən 600 AZN bərpa edərsə, əlavə xərclər nəzərə alınmadan xalis zərər 400 AZN olar. Bərpa zəmanətli deyil; hüquqi və müqavilə şərtləri, xərclər və mümkün məhdudiyyətlər nəzərə alınmalıdır.", "en": "Subrogation may allow an insurer that paid a loss to pursue a responsible third party. Benefit: successful recovery may reduce the net loss borne by the insurer and enable recovery from the responsible party. Educational example: an insurer pays AZN 1,000 and recovers AZN 600 from the responsible party, leaving a net loss of AZN 400 before additional expenses. Recovery is not guaranteed and depends on applicable law, contract terms, expenses and limitations.", "ru": "Суброгация может позволить страховщику после выплаты предъявить требование ответственному лицу. Польза: успешное возмещение может уменьшить чистый убыток страховщика и позволить взыскать средства с ответственного лица. Учебный пример: страховщик выплатил 1 000 AZN и взыскал 600 AZN, поэтому чистый убыток до дополнительных расходов составил 400 AZN. Взыскание не гарантировано и зависит от закона, договора, расходов и ограничений."}}
export const knowledge: Entry[] = [...baseKnowledge,...supplementalKnowledge].map(e=>Object.prototype.hasOwnProperty.call(v91Notes,e.id)?{...e,text:v91Notes[e.id],...(e.id==='deductible'?{terms:"franşiza fransiza deductible excess франшиза şərtli şərtsiz sertli sertsiz conditional unconditional условная безусловная"}:{})}:e)
export const normalize = (s: string) => s.toLowerCase().replace(/ı/g,'i').replace(/ə/g,'e').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const stop = new Set('ne nedir nece ucun haqqinda olan et bu bir men mene what is are how the a an of for to my about explain tell me in and does что такое как мне для по о мой мои это'.split(' '))
const tokens = (s: string) => normalize(s).split(' ').filter(t=>t.length>=2&&!stop.has(t))
export function retrieve(query: string, max = 3) {
 const all = [...new Set(tokens(query))]
 const generic = new Set(['sigorta','insurance','страхование','страхования','страховка'])
 const specific = all.filter(t=>!generic.has(t))
 const q = specific.length ? specific : all
 return knowledge.map(entry => {
  const terms = new Set(tokens(entry.terms + ' ' + Object.values(entry.title).join(' ')))
  const exact = q.filter(term=>terms.has(term)).length
  const partial = q.filter(term=>!terms.has(term)&&term.length>=4&&[...terms].some(t=>t.length>=4&&(term.startsWith(t)||t.startsWith(term)))).length
  const phrase = (entry.id !== 'insurance' || !specific.length) && Object.values(entry.title).some(title=>normalize(title).split(' ').length>1&&normalize(query).includes(normalize(title))) ? 5 : 0
  const score = exact*3 + partial*1.5 + phrase
  return {entry,score}
 }).filter(x=>x.score>=3).sort((a,b)=>b.score-a.score).slice(0,max).map(x=>x.entry)
}
export type Intent = 'policies'|'claims'|'applications'|'quote'|'knowledge'
export function routeIntent(input: string): Intent {
 const q=normalize(input)
 // Read operations require clear ownership/list/status language; informational questions stay in knowledge search.
 if (/^(aktiv muqavilelerim|muqavilelerimi goster|my active policies|show my policies|мои активные полисы|покажи мои полисы)$/.test(q)) return 'policies'
 if (/^(hadiselerimi goster|hadiselerimin statusu|my claims|show my claims|мои заявления|покажи мои заявления)$/.test(q)) return 'claims'
 if (/^(muracietlerimin statusu|muracietlerimi goster|my application status|show my applications|статус моих заявок|покажи мои заявки)$/.test(q)) return 'applications'
 if (/^(sigorta haqqini hesabla|qiymeti hesabla|calculate premium|calculate a premium|рассчитать стоимость|рассчитать премию)$/.test(q)) return 'quote'
 return 'knowledge'
}
export function validQuote(type: string, coverage: number, months: number) { return ['Motor','Property','Travel','Health'].includes(type)&&Number.isFinite(coverage)&&coverage>=100&&coverage<=1000000&&[1,3,6,12].includes(months) }

/* app.js: views, routing, language, theme, light study, enquiry builder. */
(function(){
"use strict";
const D=window.MHD, $=(s,r)=> (r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
const S={
en:{
 nHome:"Home",nWork:"Projects",nLight:"Seasons",nStudio:"Studio",nSvc:"Services",nJoin:"Join us",nContact:"Contact",start:"Start a project",
 theme:"Switch between light and dark",menu:"Menu",
 nPartners:"Partners",nNews:"News",
 baEyebrow:"Drawing and building",baDraw:"Drawing",baPhoto:"Photo",baAria:"Move between drawing and photo",
 baNote:"Drag the handle to compare. This line drawing is generated from the photograph as a placeholder. The studio's own sketches or renders will replace it.",
 mtEyebrow:"Material sample",mtTitle:"See the facade in another material",
 mtNote:"Stone is the studio's own visualisation. Wood and plaster are recoloured by computer to show the idea. For a real project the studio would render each option.",
 paTitle:"The people and institutions we build with",
 paLead:"Public clients, private clients and the engineers who work on our projects. Only names already published with our projects are listed.",
 paClients:"Clients",paPartners:"Partners and recognition",paSee:"See the work",
 paNote:"Logos will be added when the studio confirms them with each organisation.",
 paJoinT:"Want to work with us?",paJoinP:"Engineers, consultants, suppliers and architects are welcome.",paJoinB:"How to join",
 nwTitle:"Projects, recognition and notes from the studio",
 nwLead:"Ten short posts about our buildings. An exact date is given where one is published. The rest carry the year of the project.",
 kd:{award:"Recognition",project:"Project",idea:"Note",site:"Website"},
 nwBack:"All news",nwOpen:"See more",nwHome:"Latest news",nwAll:"All news",
 waBtn:"WhatsApp",callBtn:"Call now",
 hEyebrow:"Architecture and interiors · Tbilisi · since 2012",hTitle:"Buildings shaped by where they stand",
 hLead:"MHD Group designs homes, workplaces and public buildings across Georgia, from the Black Sea coast to the high Caucasus.",
 hSee:"See the projects",hCap:"Public Service Hall, Gldani, 2024",
 f1:"the year the studio started work",f2:"public buildings built for the Ministry of Justice and local communities",f3:"altitude of our highest building, in Stepantsminda",f4:"of Zestaponi hall's electricity comes from its own roof",
 selEyebrow:"Selected work",selTitle:"Public halls, offices and homes",all:"All projects",
 secEyebrow:"Section through Georgia, west to east",secTitle:"From sea level to 1,740 m",
 secLead:"Each site sets its own rules for wind, snow, sun and stone. The drawing places every building at the altitude of its town.",
 sea:"Black Sea",tbl:"Tbilisi",n3:"3 projects",
 ltEyebrow:"Seasons and light",ltTitle:"See a real building through the year",
 ltLead:"Pick one of six built projects, choose a season and move the sun from first light to late evening. The photograph is real. The light is simulated.",
 ltOpen:"See it through the seasons",
 svEyebrow:"What we do",svTitle:"From the first sketch to the finished interior",svAll:"All services",
 ctaTitle:"Have a site, a brief or an idea?",ctaLead:"Tell us what you plan to build. We reply to every enquiry.",ctaBtn:"Write to us",
 wEyebrow:"Projects",wTitle:"Fourteen projects, ten of them built public buildings",wLead:"Filter by kind of building. Every photograph is of the real project unless it is marked as a concept or visualisation.",
 fAll:"All",fBuilt:"Built only",shown:"shown",
 fLoc:"Location",fYear:"Year",fStatus:"Status",fType:"Type",fArea:"Area",fAlt:"Altitude",masl:"m above sea level",
 gal:"Photographs",prev:"Previous project",next:"Next project",back:"All projects",
 pjLight:"See this building in any season and at any hour.",pjLightBtn:"See it through the year",
 photoOf:"photo",credit:"Photographs and images: MHD Group, from the studio's Architizer profile and Facebook page.",
 lEyebrow:"Seasons and light",lTitle:"One building, four seasons, every hour",
 lLead:"Architecture is never seen in one light. Choose a project, pick a season and drag the time to watch it from dawn to night.",
 lProj:"Project",lSeason:"Season",lTime:"Time of day",spring:"Spring",summer:"Summer",autumn:"Autumn",winter:"Winter",
 pMorning:"Morning",pNoon:"Noon",pDusk:"Dusk",pEvening:"Evening",play:"Play a day",stop:"Stop",orig:"Original photo",realDusk:"Real dusk photo",
 tagSim:"Simulated light on a real photo",tagOrig:"Original photograph",tagReal:"Real photograph taken at dusk",
 sunrise:"Sunrise",sunset:"Sunset",inTbilisi:"Sun times for Tbilisi, mid-season",
 ph:{night:"Night",dawn:"Dawn",sunrise:"Sunrise",morning:"Morning",noon:"Midday",afternoon:"Afternoon",sunset:"Sunset",dusk:"Dusk"},
 t1h:"What is real",t1p:"The building, the site and the photograph. All six are built projects photographed for the studio. Press Original photo at any time to compare.",
 t2h:"What is simulated",t2p:"Sky colour, the height of the sun, interior lights after dark, snow, and foliage colour. Your browser recolours the photo live. Shadows stay as photographed.",
 t3h:"What comes next",t3p:"For new projects the studio can replace this with rendered views for each season and hour, so clients see their own building before it is built.",
 openPj:"Open project page",noGl:"Your browser cannot run the full simulation, so a simpler colour grade is shown.",
 stEyebrow:"Studio",stTitle:"A Tbilisi studio building across the whole country",
 stLead:"MHD Group is an architectural company working since 2012. Most of our commissions are homes. Our best-known buildings are public: halls and offices where people handle everyday services under one roof.",
 apTitle:"How we work",
 a1h:"The site decides",a1p:"In Khashuri one of the two floors is half sunk into the ground, so the hall does not rise too high above the main street.",
 a2h:"Public means open",a2p:"In Zestaponi and Terjola you can see through the building to the town and the courtyard behind it. A public hall should be easy to read from the street.",
 a3h:"Materials from the place",a3p:"Natural stone in Stepantsminda and Akhalkalaki, wood and stone in Tianeti. Materials that belong to the region and age well in its weather.",
 a4h:"Climate as a brief",a4p:"Rooftop solar gives Zestaponi 60% of its electricity. In Poti a double facade shelters the offices from sea wind and carries photovoltaic panels.",
 tmTitle:"Team",tmNote:"Projects are developed with structural engineers at Cubicon (lead engineer Saba Papashvili) and with MEP engineers. The Public Registry Office was designed with architect Marine Lazashvili and team members Ana Alpaidze and Elene Beridze.",
 rcTitle:"Recognition",rcLead:"Four buildings have been selected as featured projects by Architizer.",
 svTitle2:"Services",svLead:"One team for the building and its interior, working with engineers from concept to site.",
 s1h:"Architectural design",s1p:"Concept, sketch design, permit drawings and full working documentation.",s1l:["Site and brief analysis","Concept and 3D visualisation","Permit and working drawings"],
 s2h:"Interior design",s2p:"Interiors, furniture and lighting planned together with the architecture.",s2l:["Space planning","Materials, furniture, lighting","Detail drawings"],
 s3h:"Public and civic buildings",s3p:"Service halls, registry offices and community centres for public clients.",s3l:["Visitor and staff flows","Accessibility","Durable, low-maintenance materials"],
 s4h:"Private houses",s4p:"Houses and villas designed around the slope, the view and the way a family lives.",s4l:["Houses on sloped sites","Terraces and landscape","Interior fit-out"],
 s5h:"Workplaces",s5p:"Office buildings and office interiors with daylight, shelter and room to meet.",s5l:["Office buildings","Workplace interiors","Facade strategy"],
 s6h:"Coordination and site supervision",s6p:"We coordinate structure and building services and follow the work on site.",s6l:["Structural and MEP coordination","Energy and solar strategy","Author's supervision"],
 prTitle:"How a project runs",
 p1:"Brief and site",p1p:"We visit the site, study its slope, views, climate and neighbours, and agree the brief and budget with you.",
 p2:"Concept",p2p:"Massing, plans and first visualisations. You see how the building sits on the site before details are drawn.",
 p3:"Design and permits",p3p:"The design is developed with engineers and prepared for approval.",
 p4:"Working drawings",p4p:"Full documentation for construction, including interiors where we design them.",
 p5:"On site",p5p:"Author's supervision until the building is complete.",
 svNote:"This list is a draft based on the studio's published work. The studio will confirm the final scope of services.",
 jEyebrow:"Join us",jTitle:"For architects, designers and partners",
 jLead:"Good buildings are made by many hands. We are glad to hear from people who want to work with us, whether for one project or for years.",
 j1h:"Architects and designers",j1p:"We do not keep a fixed list of vacancies. Send your portfolio at any time and we will keep it on file.",j1l:["Portfolio as one PDF or a link","A short note on what you want to work on","Software you work in"],
 j2h:"Students and interns",j2p:"Internships on live projects, from concept models to working drawings.",j2l:["Your school and year","Portfolio or student projects","When you are available"],
 j3h:"Engineers and consultants",j3p:"Structural, MEP, energy, lighting, landscape and visualisation partners.",j3l:["Your discipline and team size","Completed projects","Typical timelines"],
 j4h:"Suppliers and manufacturers",j4p:"Facade systems, glazing, HPL, natural stone, timber, lighting and furniture.",j4l:["Product range and samples","Technical data and certificates","Projects where it is installed"],
 jBtn:"Write to us",jNote:"Send materials to",
 cEyebrow:"Contact",cTitle:"Let's talk about your project",cLead:"Tell us about your site, your brief and your timeline. Use the form to put your message together, then send it by email or Facebook.",
 cPhone:"Phone",cEmail:"Email",cWeb:"Website",cOffice:"Office",cCity:"Tbilisi, Georgia",
 fmTitle:"Build your message",fmWho:"I am",who:["A client","An architect or designer","An engineer or consultant","A supplier","Other"],
 fmName:"Your name",fmReach:"Your email or phone",fmKind:"Kind of project",kinds:["Not sure yet","Private house","Apartment or interior","Office or commercial","Public building","Other"],
 fmWhere:"Location of the site",fmSize:"Approximate size",fmSizePh:"for example 250 m²",fmWhen:"When do you want to start",whens:["As soon as possible","Within 3 months","Within a year","Just exploring"],
 fmMsg:"Anything else we should know",fmOut:"Your message",copy:"Copy message",copied:"Copied. Paste it into your email or Messenger.",copyFail:"Select the text above and copy it.",mail:"Open in email",fb:"Message on Facebook",
 mHello:"Hello MHD Group,",mIam:"I am writing as",mKind:"Project",mWhere:"Site",mSize:"Size",mWhen:"Start",mReach:"You can reach me at",
 fTag:"Architecture and interior design. Tbilisi, Georgia.",fSite:"Site",fTalk:"Contact",fFind:"Find us",rights:"All rights reserved."
},
ka:{
 nHome:"მთავარი",nWork:"პროექტები",nLight:"სეზონები",nStudio:"სტუდია",nSvc:"მომსახურება",nJoin:"თანამშრომლობა",nContact:"კონტაქტი",start:"პროექტის დაწყება",
 theme:"ნათელი და მუქი რეჟიმის გადართვა",menu:"მენიუ",
 nPartners:"პარტნიორები",nNews:"სიახლეები",
 baEyebrow:"ნახატი და შენობა",baDraw:"ნახატი",baPhoto:"ფოტო",baAria:"გადაადგილება ნახატსა და ფოტოს შორის",
 baNote:"შესადარებლად გადაადგილეთ სახელური. ეს ხაზოვანი ნახატი ფოტოდანაა გენერირებული და დროებითია. მას სტუდიის ესკიზები ან რენდერები ჩაანაცვლებს.",
 mtEyebrow:"მასალის ნიმუში",mtTitle:"ნახეთ ფასადი სხვა მასალით",
 mtNote:"ქვის ვარიანტი სტუდიის ვიზუალიზაციაა. ხე და ბათქაში კომპიუტერულად არის შეცვლილი, იდეის საჩვენებლად. რეალური პროექტისთვის თითოეულ ვარიანტს სტუდია ცალკე დაარენდერებს.",
 paTitle:"ვისთან ერთად ვაშენებთ",
 paLead:"საჯარო და კერძო დამკვეთები და ინჟინრები, რომლებიც ჩვენს პროექტებზე მუშაობენ. აქ მხოლოდ ის სახელებია, რომლებიც ჩვენს პროექტებთან ერთად უკვე გამოქვეყნებულია.",
 paClients:"დამკვეთები",paPartners:"პარტნიორები და აღიარება",paSee:"ნახეთ ნამუშევარი",
 paNote:"ლოგოები დაემატება მას შემდეგ, რაც სტუდია მათ გამოყენებას თითოეულ ორგანიზაციასთან შეათანხმებს.",
 paJoinT:"გსურთ ჩვენთან თანამშრომლობა?",paJoinP:"ველით ინჟინრებს, კონსულტანტებს, მომწოდებლებსა და არქიტექტორებს.",paJoinB:"როგორ შემოგვიერთდეთ",
 nwTitle:"პროექტები, აღიარება და სტუდიის ჩანაწერები",
 nwLead:"ათი მოკლე ჩანაწერი ჩვენი შენობების შესახებ. ზუსტი თარიღი მითითებულია იქ, სადაც ის გამოქვეყნებულია. დანარჩენზე პროექტის წელია.",
 kd:{award:"აღიარება",project:"პროექტი",idea:"ჩანაწერი",site:"ვებგვერდი"},
 nwBack:"ყველა სიახლე",nwOpen:"ვრცლად ნახვა",nwHome:"ბოლო სიახლეები",nwAll:"ყველა სიახლე",
 waBtn:"WhatsApp",callBtn:"დარეკვა",
 hEyebrow:"არქიტექტურა და ინტერიერი · თბილისი · 2012 წლიდან",hTitle:"არქიტექტურა, რომელსაც ადგილი კარნახობს",
 hLead:"MHD Group აპროექტებს საცხოვრებელ სახლებს, ოფისებსა და საჯარო შენობებს მთელ საქართველოში, შავი ზღვის სანაპიროდან კავკასიონის მთებამდე.",
 hSee:"ნახეთ პროექტები",hCap:"იუსტიციის სახლი, გლდანი, 2024",
 f1:"სტუდიის დაარსების წელი",f2:"აშენებული საჯარო შენობა სამინისტროსა და თემებისთვის",f3:"ჩვენი ყველაზე მაღალმთიანი შენობა, სტეფანწმინდაში",f4:"ელექტროენერგიისა ზესტაფონში სახურავის მზის პანელებიდან",
 selEyebrow:"რჩეული პროექტები",selTitle:"საჯარო შენობები, ოფისები და სახლები",all:"ყველა პროექტი",
 secEyebrow:"საქართველოს ჭრილი, დასავლეთიდან აღმოსავლეთისკენ",secTitle:"ზღვის დონიდან 1,740 მეტრამდე",
 secLead:"ყველა ადგილს თავისი პირობები აქვს: ქარი, თოვლი, მზე და ქვა. ნახაზზე თითოეული შენობა თავისი ქალაქის სიმაღლეზეა ნაჩვენები.",
 sea:"შავი ზღვა",tbl:"თბილისი",n3:"3 პროექტი",
 ltEyebrow:"სეზონები და განათება",ltTitle:"ნახეთ ნამდვილი შენობა წლის ყველა დროს",
 ltLead:"აირჩიეთ ექვსი აშენებული პროექტიდან ერთ-ერთი, შეარჩიეთ წელიწადის დრო და გადაიყვანეთ მზე გათენებიდან გვიან საღამომდე. ფოტო ნამდვილია, განათება კი კომპიუტერულად არის მოდელირებული.",
 ltOpen:"ნახეთ სეზონების მიხედვით",
 svEyebrow:"რას ვაკეთებთ",svTitle:"პირველი ესკიზიდან დასრულებულ ინტერიერამდე",svAll:"სრული ჩამონათვალი",
 ctaTitle:"გაქვთ ნაკვეთი ან იდეა?",ctaLead:"მოგვწერეთ, რის აშენებას გეგმავთ. ყველა წერილს ვპასუხობთ.",ctaBtn:"მოგვწერეთ",
 wEyebrow:"პროექტები",wTitle:"თოთხმეტი პროექტი, მათ შორის ათი აშენებული საჯარო შენობა",wLead:"დაალაგეთ შენობის ტიპის მიხედვით. ყველა ფოტოზე ნამდვილი, აშენებული ობიექტია, გარდა იმ პროექტებისა, რომლებიც კონცეფციად ან ვიზუალიზაციად არის მონიშნული.",
 fAll:"ყველა",fBuilt:"მხოლოდ აშენებული",shown:"პროექტი",
 fLoc:"მდებარეობა",fYear:"წელი",fStatus:"სტატუსი",fType:"ტიპი",fArea:"ფართობი",fAlt:"სიმაღლე",masl:"მ ზღვის დონიდან",
 gal:"ფოტოები",prev:"წინა პროექტი",next:"შემდეგი პროექტი",back:"ყველა პროექტი",
 pjLight:"ნახეთ ეს შენობა წლის ნებისმიერ დროსა და დღის ნებისმიერ საათზე.",pjLightBtn:"ნახეთ სეზონების მიხედვით",
 photoOf:"ფოტო",credit:"ფოტოები და გამოსახულებები: MHD Group, სტუდიის Architizer-ის პროფილიდან და Facebook გვერდიდან.",
 lEyebrow:"სეზონები და განათება",lTitle:"ერთი შენობა, ოთხი სეზონი, ყველა საათი",
 lLead:"არქიტექტურა ერთნაირ განათებაში არასდროს ჩანს. აირჩიეთ პროექტი და წელიწადის დრო, შემდეგ გადაადგილეთ საათი და ნახეთ შენობა გათენებიდან ღამემდე.",
 lProj:"პროექტი",lSeason:"სეზონი",lTime:"დღის დრო",spring:"გაზაფხული",summer:"ზაფხული",autumn:"შემოდგომა",winter:"ზამთარი",
 pMorning:"დილა",pNoon:"შუადღე",pDusk:"შებინდება",pEvening:"საღამო",play:"მთელი დღის ჩვენება",stop:"შეჩერება",orig:"ორიგინალი ფოტო",realDusk:"ნამდვილი ფოტო შებინდებისას",
 tagSim:"მოდელირებული განათება ნამდვილ ფოტოზე",tagOrig:"ორიგინალი ფოტო",tagReal:"შებინდებისას გადაღებული ნამდვილი ფოტო",
 sunrise:"მზის ამოსვლა",sunset:"მზის ჩასვლა",inTbilisi:"მზის ამოსვლისა და ჩასვლის დრო თბილისში, სეზონის შუა პერიოდში",
 ph:{night:"ღამე",dawn:"გათენება",sunrise:"მზის ამოსვლა",morning:"დილა",noon:"შუადღე",afternoon:"ნაშუადღევი",sunset:"მზის ჩასვლა",dusk:"შებინდება"},
 t1h:"რა არის ნამდვილი",t1p:"შენობა, ადგილი და ფოტო. ექვსივე აშენებული ობიექტია და სტუდიის დაკვეთით არის გადაღებული. შესადარებლად ნებისმიერ დროს დააჭირეთ ღილაკს „ორიგინალი ფოტო“.",
 t2h:"რა არის მოდელირებული",t2p:"ცის ფერი, მზის სიმაღლე, ფანჯრებში ანთებული შუქი დაღამების შემდეგ, თოვლი და ფოთლების ფერი. ფოტოს ფერები თქვენს ბრაუზერში, რეალურ დროში იცვლება. ჩრდილები ისეთივე რჩება, როგორიც გადაღებისას იყო.",
 t3h:"შემდეგი ნაბიჯი",t3p:"ახალი პროექტებისთვის სტუდიას შეუძლია ამის ნაცვლად თითოეული სეზონისა და საათის რენდერები მოამზადოს, რომ დამკვეთმა საკუთარი შენობა მშენებლობამდე ნახოს.",
 openPj:"პროექტის გვერდი",noGl:"თქვენს ბრაუზერში სრული სიმულაცია ვერ ეშვება, ამიტომ ფერების გამარტივებულ ვერსიას ხედავთ.",
 stEyebrow:"სტუდია",stTitle:"თბილისური სტუდია, რომელიც მთელ საქართველოში აშენებს",
 stLead:"MHD Group არქიტექტურული კომპანიაა და 2012 წლიდან მუშაობს. ჩვენი შეკვეთების უმეტესობა საცხოვრებელი სახლებია, ყველაზე ცნობილი ნამუშევრები კი საჯარო შენობებია: იუსტიციის სახლები და ოფისები, სადაც მოქალაქეები ყოველდღიურ მომსახურებას ერთ სივრცეში იღებენ.",
 apTitle:"როგორ ვმუშაობთ",
 a1h:"ყველაფერს ადგილი განსაზღვრავს",a1p:"ხაშურში ორი სართულიდან ერთი ნახევრად მიწაშია ჩაშვებული, რომ შენობა მთავარი ქუჩიდან ზედმეტად მაღალი არ ჩანდეს.",
 a2h:"საჯარო ნიშნავს ღიას",a2p:"ზესტაფონსა და თერჯოლაში შენობის გავლით ქალაქი და შიდა ეზო ჩანს. საჯარო შენობა ქუჩიდანვე ადვილად აღსაქმელი უნდა იყოს.",
 a3h:"ადგილობრივი მასალა",a3p:"ბუნებრივი ქვა სტეფანწმინდასა და ახალქალაქში, ხე და ქვა თიანეთში. მასალა, რომელიც ამ კუთხისთვისაა დამახასიათებელი და ადგილობრივ ამინდს წლების განმავლობაში უძლებს.",
 a4h:"კლიმატი, როგორც ამოცანა",a4p:"ზესტაფონში სახურავის მზის პანელები ელექტროენერგიის 60%-ს იძლევა. ფოთში ორმაგი ფასადი ოფისებს ზღვის ქარისგან იცავს და ზედ მზის პანელებია დამონტაჟებული.",
 tmTitle:"გუნდი",tmNote:"პროექტებზე ვმუშაობთ Cubicon-ის კონსტრუქტორებთან (მთავარი ინჟინერი საბა პაპაშვილი) და საინჟინრო ქსელების სპეციალისტებთან ერთად. საჯარო რეესტრის ოფისი დაპროექტდა არქიტექტორ მარინე ლაზაშვილთან და გუნდის წევრებთან, ანა ალფაიძესა და ელენე ბერიძესთან ერთად.",
 rcTitle:"აღიარება",rcLead:"Architizer-მა ჩვენი ოთხი შენობა რჩეულ პროექტად დაასახელა.",
 svTitle2:"მომსახურება",svLead:"ერთი გუნდი შენობისთვისაც და ინტერიერისთვისაც. ინჟინრებთან ერთად ვმუშაობთ კონცეფციიდან მშენებლობის დასრულებამდე.",
 s1h:"არქიტექტურული პროექტირება",s1p:"კონცეფცია, ესკიზური პროექტი, სანებართვო ნახაზები და სრული სამუშაო დოკუმენტაცია.",s1l:["ნაკვეთისა და საპროექტო დავალების ანალიზი","კონცეფცია და 3D ვიზუალიზაცია","სანებართვო და სამუშაო ნახაზები"],
 s2h:"ინტერიერის დიზაინი",s2p:"ინტერიერი, ავეჯი და განათება, დაგეგმილი არქიტექტურასთან ერთად.",s2l:["სივრცის დაგეგმარება","მასალა, ავეჯი, განათება","დეტალური ნახაზები"],
 s3h:"საჯარო შენობები",s3p:"იუსტიციის სახლები, რეესტრის ოფისები და საზოგადოებრივი ცენტრები საჯარო დამკვეთებისთვის.",s3l:["ვიზიტორებისა და თანამშრომლების ნაკადები","ადაპტირებული გარემო","გამძლე, ადვილად მოსავლელი მასალა"],
 s4h:"კერძო სახლები",s4p:"სახლები და ვილები, რომლებიც ფერდობს, ხედსა და ოჯახის ცხოვრების წესს ერგება.",s4l:["სახლები ფერდობზე","ტერასები და ლანდშაფტი","ინტერიერის მოწყობა"],
 s5h:"სამუშაო სივრცეები",s5p:"საოფისე შენობები და ოფისის ინტერიერები: ბუნებრივი განათება, კომფორტული გარემო და შეხვედრების სივრცეები.",s5l:["საოფისე შენობები","ოფისის ინტერიერი","ფასადის გადაწყვეტა"],
 s6h:"კოორდინაცია და საავტორო ზედამხედველობა",s6p:"ვაკოორდინირებთ კონსტრუქციულ და საინჟინრო ნაწილებს და მშენებლობის პროცესს ადგილზე ვაკვირდებით.",s6l:["კონსტრუქციებისა და ქსელების კოორდინაცია","ენერგოეფექტურობა და მზის ენერგია","საავტორო ზედამხედველობა"],
 prTitle:"როგორ მიმდინარეობს პროექტი",
 p1:"საპროექტო დავალება და ნაკვეთი",p1p:"ვათვალიერებთ ნაკვეთს, ვსწავლობთ რელიეფს, ხედებს, კლიმატსა და გარემოს და თქვენთან ერთად ვათანხმებთ საპროექტო დავალებასა და ბიუჯეტს.",
 p2:"კონცეფცია",p2p:"მოცულობა, გეგმები და პირველი ვიზუალიზაციები. დეტალურ ნახაზებამდე ხედავთ, როგორ ჯდება შენობა ნაკვეთზე.",
 p3:"პროექტი და ნებართვები",p3p:"პროექტი ინჟინრებთან ერთად მუშავდება და შესათანხმებლად მზადდება.",
 p4:"სამუშაო ნახაზები",p4p:"სრული სამშენებლო დოკუმენტაცია, ინტერიერის ჩათვლით, თუ მასაც ჩვენ ვაპროექტებთ.",
 p5:"მშენებლობა",p5p:"საავტორო ზედამხედველობა შენობის დასრულებამდე.",
 svNote:"ეს ჩამონათვალი სამუშაო ვერსიაა და სტუდიის გამოქვეყნებულ ნამუშევრებს ეფუძნება. მომსახურების საბოლოო ჩამონათვალს სტუდია დაადასტურებს.",
 jEyebrow:"თანამშრომლობა",jTitle:"არქიტექტორებისთვის, დიზაინერებისა და პარტნიორებისთვის",
 jLead:"კარგ შენობას ბევრი ადამიანი ქმნის. სიამოვნებით გაგიცნობთ, თუ ჩვენთან მუშაობა გსურთ, იქნება ეს ერთი პროექტი თუ მრავალწლიანი თანამშრომლობა.",
 j1h:"არქიტექტორები და დიზაინერები",j1p:"მუდმივი ვაკანსიების სია არ გვაქვს. პორტფოლიო ნებისმიერ დროს გამოგვიგზავნეთ, აუცილებლად შევინახავთ.",j1l:["პორტფოლიო ერთ PDF ფაილად ან ბმულად","მოკლე წერილი იმაზე, რაზე გსურთ მუშაობა","პროგრამები, რომლებშიც მუშაობთ"],
 j2h:"სტუდენტები და სტაჟიორები",j2p:"სტაჟირება მიმდინარე პროექტებზე, კონცეფციის მაკეტიდან სამუშაო ნახაზებამდე.",j2l:["სასწავლებელი და კურსი","პორტფოლიო ან სასწავლო პროექტები","როდის შეგიძლიათ დაწყება"],
 j3h:"ინჟინრები და კონსულტანტები",j3p:"კონსტრუქტორები, საინჟინრო ქსელების, ენერგოეფექტურობის, განათების, ლანდშაფტისა და ვიზუალიზაციის პარტნიორები.",j3l:["დარგი და გუნდის ზომა","დასრულებული პროექტები","სამუშაოს შესრულების ჩვეული ვადები"],
 j4h:"მომწოდებლები და მწარმოებლები",j4p:"ფასადის სისტემები, მინა, HPL, ბუნებრივი ქვა, ხე, განათება და ავეჯი.",j4l:["პროდუქცია და ნიმუშები","ტექნიკური მონაცემები და სერტიფიკატები","ობიექტები, სადაც გამოყენებულია"],
 jBtn:"მოგვწერეთ",jNote:"მასალები გამოგვიგზავნეთ ელფოსტაზე:",
 cEyebrow:"კონტაქტი",cTitle:"ვისაუბროთ თქვენს პროექტზე",cLead:"მოგვწერეთ ნაკვეთის, საპროექტო დავალებისა და ვადების შესახებ. ფორმა დაგეხმარებათ წერილის შედგენაში, შემდეგ კი გამოგვიგზავნეთ ელფოსტით ან Facebook-ით.",
 cPhone:"ტელეფონი",cEmail:"ელფოსტა",cWeb:"ვებგვერდი",cOffice:"ოფისი",cCity:"თბილისი, საქართველო",
 fmTitle:"შეადგინეთ წერილი",fmWho:"მე ვარ",who:["დამკვეთი","არქიტექტორი ან დიზაინერი","ინჟინერი ან კონსულტანტი","მომწოდებელი","სხვა"],
 fmName:"თქვენი სახელი",fmReach:"თქვენი ელფოსტა ან ტელეფონი",fmKind:"პროექტის ტიპი",kinds:["ჯერ არ ვიცი","კერძო სახლი","ბინა ან ინტერიერი","ოფისი ან კომერციული","საჯარო შენობა","სხვა"],
 fmWhere:"ნაკვეთის მდებარეობა",fmSize:"სავარაუდო ფართობი",fmSizePh:"მაგალითად 250 მ²",fmWhen:"როდის გსურთ დაწყება",whens:["რაც შეიძლება მალე","3 თვეში","ერთ წელიწადში","ჯერ მხოლოდ ვინტერესდები"],
 fmMsg:"კიდევ რა უნდა ვიცოდეთ",fmOut:"თქვენი წერილი",copy:"წერილის კოპირება",copied:"დაკოპირდა. ჩასვით ელფოსტაში ან Messenger-ში.",copyFail:"მონიშნეთ ზემოთ მოცემული ტექსტი და დააკოპირეთ.",mail:"ელფოსტაში გახსნა",fb:"მოგვწერეთ Facebook-ზე",
 mHello:"გამარჯობა, MHD Group,",mIam:"გწერთ როგორც",mKind:"პროექტი",mWhere:"ნაკვეთი",mSize:"ფართობი",mWhen:"დაწყება",mReach:"დამიკავშირდით",
 fTag:"არქიტექტურა და ინტერიერის დიზაინი. თბილისი, საქართველო.",fSite:"გვერდები",fTalk:"კონტაქტი",fFind:"გვიპოვეთ",rights:"ყველა უფლება დაცულია."
}};
const st={lang:store.get("mhd-lang")==="ka"?"ka":"en",filter:"all",built:false,
 lab:{pid:"stepantsminda",season:"summer",time:13,orig:false,real:false,playing:0}};
let T=S[st.lang];
const L=o=>o?(o[st.lang]??o.en):"";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const img=n=>"img/"+n+".jpg";
const P=id=>D.projects.find(p=>p.id===id);
const fmtAlt=a=>a.toLocaleString("en-US");
const hhmm=t=>{const h=Math.floor(t+1e-6),m=Math.round((t-h)*60);return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");};
const MARK='<svg class="mark" viewBox="0 0 742 292" fill="currentColor" stroke="currentColor" stroke-linecap="square" aria-hidden="true"><g fill="none" stroke-width="4"><path d="M4 233 H737 M4 233 L19 219 M216 14 L267 66 M337 54 V205 M350 163 H402 M405 118 V205 M405 118 H438 Q460 118 460 142 V181 Q460 205 438 205 H405"/></g><path stroke="none" d="M32 205 L211 12 L224 17 L37 205Z M150 205 L336 5 L342 5 L342 32 L156 205Z"/><text x="602" y="287" stroke="none" font-family="Archivo,sans-serif" font-size="38" textLength="137" lengthAdjust="spacingAndGlyphs">GROUP</text></svg>';
const LVL='<svg viewBox="0 0 13 11" aria-hidden="true"><path d="M1 1 H12 L6.5 9 Z"/></svg>';
const lvl=p=>p.alt!=null?`<span class="lvl" title="${esc(T.fAlt)}">${LVL}${fmtAlt(p.alt)} m</span>`:"";
const M=window.MHD_MORE;
const NAV=[["home","nHome"],["work","nWork"],["light","nLight"],["studio","nStudio"],["services","nSvc"],["partners","nPartners"],["news","nNews"],["join","nJoin"],["contact","nContact"]];
const MOBILE_ONLY=["join","contact"];
const tel=()=>D.contact.phone.replace(/[^+\d]/g,"");

/* ---------- shell ---------- */
function header(route){
 const cur=route.startsWith("p-")?"work":route.startsWith("n-")?"news":route;
 $("#hdr").innerHTML=`<div class="wrap hbar">
  <a class="logo" href="#home" aria-label="MHD Group">${MARK}</a>
  <nav class="nav" id="nav" aria-label="Main">${NAV.slice(1).map(([h,k])=>`<a href="#${h}"${MOBILE_ONLY.includes(h)?' class="mo"':""}${cur===h?' aria-current="page"':""}>${T[k]}</a>`).join("")}</nav>
  <button class="menu" id="menu" type="button" aria-label="${T.menu}" aria-expanded="false" aria-controls="nav"><span></span></button>
  <div class="lang" role="group" aria-label="Language">
   <button id="l-ka" type="button" aria-pressed="${st.lang==="ka"}">ქარ</button><button id="l-en" type="button" aria-pressed="${st.lang==="en"}">EN</button>
  </div>
  <button class="lang" id="theme" type="button" aria-label="${T.theme}" title="${T.theme}" style="width:40px;height:40px;align-items:center;justify-content:center;background:none;cursor:pointer;color:var(--ink)">
   <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 1.8 A7.2 7.2 0 0 1 9 16.2 Z" fill="currentColor"/></svg>
  </button>
  <a class="btn pri hcta" href="#contact">${T.start}</a>
 </div>`;
 $("#l-ka").onclick=()=>setLang("ka");$("#l-en").onclick=()=>setLang("en");
 $("#menu").onclick=e=>{const o=$("#nav").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o);};
 $("#theme").onclick=toggleTheme;
}
function footer(){
 const c=D.contact;
 $("#ftr").innerHTML=`<div class="wrap fgrid">
  <div>${MARK}<p>${T.fTag}</p></div>
  <div><h4>${T.fSite}</h4><ul>${NAV.map(([h,k])=>`<li><a href="#${h}">${T[k]}</a></li>`).join("")}</ul></div>
  <div><h4>${T.fTalk}</h4><ul><li><a href="mailto:${c.email}">${c.email}</a></li><li><a href="tel:${tel()}">${c.phone}</a></li><li>${T.cCity}</li></ul></div>
  <div><h4>${T.fFind}</h4><ul><li><a href="${c.webUrl}" target="_blank" rel="noopener">${c.web}</a></li><li><a href="${c.architizer}" target="_blank" rel="noopener">Architizer</a></li><li><a href="${c.facebook}" target="_blank" rel="noopener">Facebook</a></li></ul></div>
 </div><div class="wrap fbase"><span>© 2026 MHD Group. ${T.rights}</span><span>${T.credit}</span></div>`;
}
function fab(){
 let f=$("#fab");if(!f){f=document.createElement("div");f.id="fab";document.body.append(f);}
 f.innerHTML=`<a class="wa" href="https://wa.me/${tel().replace("+","")}" target="_blank" rel="noopener" aria-label="${T.waBtn}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.5 21.5l4.6-1.2A9.7 9.7 0 1 0 12 2.2Zm0 1.8a7.9 7.9 0 1 1-4 14.7l-.3-.2-2.6.7.7-2.5-.2-.3A7.9 7.9 0 0 1 12 4Zm-3 3.6c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.300s.9 2.600 1.1 2.800c.1.2 1.900 3 4.700 4.100 2.300.9 2.800.7 3.300.7.5-.1 1.600-.7 1.800-1.300.2-.6.2-1.200.2-1.300-.1-.1-.3-.2-.5-.3l-1.900-.9c-.3-.1-.5-.1-.7.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.200-.4-2.200-1.400-.8-.7-1.400-1.600-1.500-1.900-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.100c-.2-.5-.4-.5-.6-.5Z"/></svg><span>${T.waBtn}</span></a>
 <a class="call" href="tel:${tel()}" aria-label="${T.callBtn}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3h3l1.500 4.200-2 1.500a12 12 0 0 0 6.200 6.200l1.500-2L21 14.400v3A3.600 3.600 0 0 1 17.400 21 14.400 14.400 0 0 1 3 6.600 3.600 3.600 0 0 1 6.600 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><span>${T.callBtn}</span></a>`;
}
function currentTheme(){const a=document.documentElement.getAttribute("data-theme");if(a)return a;return matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}
function toggleTheme(){const n=currentTheme()==="dark"?"light":"dark";document.documentElement.setAttribute("data-theme",n);store.set("mhd-theme",n);}
function setLang(l){st.lang=l;T=S[l];store.set("mhd-lang",l);document.documentElement.lang=l;render(false);}

/* ---------- pieces ---------- */
const card=p=>`<a class="card" href="#p-${p.id}">
 <div class="pic"><img src="${img(p.cover)}" alt="${esc(L(p.name))}" loading="lazy"></div>
 <div class="meta"><span>${L(D.types[p.type])} · ${p.year||L(D.status[p.status])}</span>${lvl(p)}</div>
 <h3>${L(p.name)}</h3><p class="pl">${L(p.place)}</p></a>`;
const ctaBand=()=>`<section class="band cta-band"><div class="wrap in"><div><h2>${T.ctaTitle}</h2><p>${T.ctaLead}</p></div><a class="btn" href="#contact">${T.ctaBtn} <span class="ar">→</span></a></div></section>`;
const SVG_ICONS=[
 "M6 34 V16 L20 5 L34 16 V34Z M15 34 V24 H25 V34",
 "M5 33 H35 M9 33 V20 H24 V33 M28 33 V12 M24 12 H33 M13 14 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0",
 "M4 34 H36 M8 34 V16 M16 34 V16 M24 34 V16 M32 34 V16 M5 16 H35 L20 6 Z",
 "M4 34 H36 M8 34 V20 L20 12 L32 20 V34 M4 26 L14 18 M26 12 V8 H30 V15",
 "M4 34 H36 M8 34 V10 H19 V34 M23 34 V18 H33 V34 M12 16 H15 M12 22 H15 M12 28 H15 M27 24 H30 M27 29 H30",
 "M7 7 H33 V33 H7Z M7 18 H33 M18 7 V33 M24 24 L29 29"];
function sectionSvg(){
 const X=l=>60+(l-41.4)/(45.7-41.4)*1080, Y=a=>330-a/1900*290;
 const pts=D.projects.filter(p=>p.lon&&!["registry","house","gldani"].includes(p.id)).map(p=>({id:p.id,href:"#p-"+p.id,nm:L(p.place).split(",")[0],alt:p.alt,x:X(p.lon),y:Y(p.alt)}));
 pts.push({id:"tbl",href:"#work",nm:T.tbl+" · "+T.n3,alt:550,x:X(44.8),y:Y(550)});
 const anchor={terjola:"end",zestaponi:"start",akhalkalaki:"end",khashuri:"start",stepantsminda:"end",tianeti:"start",tbl:"middle",udabno:"start"};
 const grid=[0,500,1000,1500].map(a=>`<line class="${a?"ax":"gl"}" x1="40" x2="1160" y1="${Y(a)}" y2="${Y(a)}"/><text x="40" y="${Y(a)-6}">${a?fmtAlt(a)+" m":"0 m · "+T.sea}</text>`).join("");
 const marks=pts.map(p=>{const an=anchor[p.id]||"middle",dx=an==="end"?-10:an==="start"?10:0,ty=an==="middle"?p.y-30:p.y-10;
  return `<a href="${p.href}"><line class="stem" x1="${p.x}" x2="${p.x}" y1="${Y(0)}" y2="${p.y}"/><circle class="dot" cx="${p.x}" cy="${p.y}" r="5"/><text class="nm" x="${p.x+dx}" y="${ty}" text-anchor="${an}">${esc(p.nm)}</text><text x="${p.x+dx}" y="${ty+15}" text-anchor="${an}">${fmtAlt(p.alt)} m</text></a>`;}).join("");
 const list=D.projects.filter(p=>p.alt!=null).sort((a,b)=>b.alt-a.alt).map(p=>`<li><a href="#p-${p.id}">${L(p.name)}</a>${lvl(p)}</li>`).join("");
 return `<svg viewBox="0 0 1200 360" role="img" aria-label="${esc(T.secTitle)}">${grid}${marks}</svg><ul class="sectlist">${list}</ul>`;
}

/* ---------- views ---------- */
function vHome(){
 const feat=["stepantsminda","khashuri","house","terjola"].map(P);
 return `<section class="hero"><img src="${img("gldani0")}" alt="${esc(T.hCap)}">
  <a class="hcap" href="#p-gldani">${T.hCap} →</a>
  <div class="in"><div class="wrap"><p class="eyebrow">${T.hEyebrow}</p><h1>${T.hTitle}</h1>
   <div class="row"><p class="lead">${T.hLead}</p><div class="cta"><a class="btn pri" href="#contact">${T.start}</a><a class="btn" href="#work">${T.hSee}</a></div></div></div></div></section>
 <div class="wrap"><div class="figs">
  <div class="fig"><strong>2012</strong><span>${T.f1}</span></div><div class="fig"><strong>10</strong><span>${T.f2}</span></div>
  <div class="fig"><strong>1,740<em>m</em></strong><span>${T.f3}</span></div><div class="fig"><strong>60<em>%</em></strong><span>${T.f4}</span></div></div></div>
 <section class="band"><div class="wrap"><div class="head"><div><p class="eyebrow">${T.selEyebrow}</p><h2>${T.selTitle}</h2></div><div class="side"><a class="tlink" href="#work">${T.all} →</a></div></div>
  <div class="cards feat">${feat.map(card).join("")}</div></div></section>
 <section class="band night"><div class="wrap tease"><div><p class="eyebrow">${T.ltEyebrow}</p><h2 style="margin-top:14px">${T.ltTitle}</h2><p class="lead" style="margin-top:20px">${T.ltLead}</p><p style="margin-top:28px"><a class="btn pri" href="#light">${T.ltOpen} <span class="ar">→</span></a></p></div>
  <a class="four" href="#light" aria-label="${esc(T.ltOpen)}">${[["spring","08:00"],["summer","13:00"],["autumn","18:20"],["winter","19:00"]].map(([s,t])=>`<figure><img data-snap="${s}" src="${img("stepantsminda5")}" alt=""><figcaption>${T[s]} · ${t}</figcaption></figure>`).join("")}</a></div></section>
 <section class="band sect"><div class="wrap"><div class="head"><div><p class="eyebrow">${T.secEyebrow}</p><h2>${T.secTitle}</h2></div><p class="lead">${T.secLead}</p></div>${sectionSvg()}</div></section>
 <section class="band"><div class="wrap"><div class="head"><div><p class="eyebrow">${T.svEyebrow}</p><h2>${T.svTitle}</h2></div><div class="side"><a class="tlink" href="#services">${T.svAll} →</a></div></div>
  <div class="svc">${[1,2,3].map(i=>`<div><svg viewBox="0 0 40 40"><path d="${SVG_ICONS[i-1]}"/></svg><h3>${T["s"+i+"h"]}</h3><p>${T["s"+i+"p"]}</p></div>`).join("")}</div></div></section>
 <section class="band sect"><div class="wrap"><div class="head"><div><p class="eyebrow">${T.nNews}</p><h2>${T.nwHome}</h2></div><div class="side"><a class="tlink" href="#news">${T.nwAll} →</a></div></div>
  <div class="cards news">${posts().slice(0,3).map(pcard).join("")}</div></div></section>
 ${ctaBand()}`;
}
function vWork(){
 const counts={all:D.projects.length};Object.keys(D.types).forEach(k=>counts[k]=D.projects.filter(p=>p.type===k).length);
 const list=D.projects.filter(p=>(st.filter==="all"||p.type===st.filter)&&(!st.built||p.status==="built"));
 return `<section class="wrap phead"><p class="eyebrow">${T.wEyebrow}</p><h1>${T.wTitle}</h1><p class="lead">${T.wLead}</p></section>
 <section class="wrap" style="padding-bottom:clamp(48px,7vw,112px)">
  <div class="filters" role="group" aria-label="${esc(T.fType)}">
   <button class="chip" type="button" data-f="all" aria-pressed="${st.filter==="all"}">${T.fAll} <small>${counts.all}</small></button>
   ${Object.keys(D.types).map(k=>`<button class="chip" type="button" data-f="${k}" aria-pressed="${st.filter===k}">${L(D.types[k])} <small>${counts[k]}</small></button>`).join("")}
   <span class="sep"></span><button class="chip" type="button" id="fbuilt" aria-pressed="${st.built}">${T.fBuilt}</button>
   <span class="count">${list.length} ${T.shown}</span></div>
  <div class="cards">${list.map(card).join("")}</div><p class="note">${T.credit}</p></section>${ctaBand()}`;
}
function vProject(id){
 const p=P(id);if(!p)return vWork();
 const i=D.projects.indexOf(p),pv=D.projects[(i-1+D.projects.length)%D.projects.length],nx=D.projects[(i+1)%D.projects.length];
 const facts=[[T.fLoc,L(p.place)],p.year?[T.fYear,p.year]:null,[T.fStatus,L(D.status[p.status])],[T.fType,L(D.types[p.type])],p.area?[T.fArea,p.area]:null,p.alt!=null?[T.fAlt,(p.alt>=100?"≈ ":"")+fmtAlt(p.alt)+" "+T.masl]:null,...(L(p.facts)||[])].filter(Boolean);
 return `<section class="pj-hero${p.small?" small":""}"><img src="${img(p.cover)}" alt="${esc(L(p.name))}"></section>
 <section class="wrap pj-top"><div><p class="eyebrow"><a href="#work" style="text-decoration:none">← ${T.back}</a></p><h1>${L(p.name)}</h1><p class="lead">${L(p.lead)}</p>
   <div class="pj-body">${L(p.text).map(x=>`<p>${x}</p>`).join("")}</div></div>
  <dl class="facts">${facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></section>
 ${M.sketch.includes(p.cover)?`<section class="wrap" style="padding-top:clamp(32px,4vw,56px)"><p class="eyebrow" style="margin-bottom:16px">${T.baEyebrow}</p>
  <div class="ba" id="ba" style="--p:50%"><img src="${img(p.cover)}" alt="${esc(L(p.name))}"><img class="sk" src="${img(p.cover+"-sk")}" alt="">
   <span class="lb l">${T.baDraw}</span><span class="lb r">${T.baPhoto}</span><span class="bar" aria-hidden="true"><i></i></span>
   <input type="range" min="0" max="100" value="50" step="0.5" aria-label="${esc(T.baAria)}"></div><p class="note">${T.baNote}</p></section>`:""}
 ${M.materials.pid===p.id?`<section class="wrap" style="padding-top:clamp(32px,4vw,56px)"><p class="eyebrow">${T.mtEyebrow}</p><h2 style="margin:12px 0 20px;font-size:clamp(24px,2.6vw,34px)">${T.mtTitle}</h2>
  <div class="mat"><div class="mtabs" role="group" aria-label="${esc(T.mtTitle)}">${M.materials.list.map((m,k)=>`<button class="chip" type="button" data-m="${k}" aria-pressed="${k===0}">${L(m.n)}</button>`).join("")}</div>
   <div class="mstage">${M.materials.list.map((m,k)=>`<img src="${img(m.img)}" alt="${esc(L(m.n))}"${k===0?' class="on"':""}>`).join("")}</div></div><p class="note">${T.mtNote}</p></section>`:""}
 <section class="wrap band" style="padding-top:clamp(32px,4vw,56px)"><p class="eyebrow" style="margin-bottom:16px">${T.gal}</p>
  <div class="gal">${p.gallery.map((g,k)=>`<button type="button" data-k="${k}" aria-label="${esc(L(p.name))}, ${T.photoOf} ${k+1}"><img src="${img(g)}" alt="" loading="lazy"></button>`).join("")}</div>
  ${p.lab?`<div class="callout"><p>${T.pjLight}</p><a class="btn" href="#light" data-lab="${p.id}">${T.pjLightBtn} <span class="ar">→</span></a></div>`:""}
  <div class="pn" style="margin-top:clamp(32px,4vw,56px)"><a href="#p-${pv.id}"><span>← ${T.prev}</span><b>${L(pv.name)}</b></a><a href="#p-${nx.id}"><span>${T.next} →</span><b>${L(nx.name)}</b></a></div></section>`;
}
function vLight(){
 const labs=D.projects.filter(p=>p.lab);
 return `<div class="night"><section class="wrap phead"><p class="eyebrow">${T.lEyebrow}</p><h1>${T.lTitle}</h1><p class="lead">${T.lLead}</p></section>
 <section class="wrap" style="padding-bottom:clamp(48px,7vw,104px)"><div class="lab">
  <div class="picks" role="group" aria-label="${esc(T.lProj)}">${labs.map(p=>`<button class="pick" type="button" data-p="${p.id}" aria-pressed="${p.id===st.lab.pid}"><img src="${img(p.lab)}" alt=""><span>${L(p.place).split(",")[0]}<br>${lvl(p)}</span></button>`).join("")}</div>
  <div class="stage" id="stage"><canvas id="lc" width="1175" height="783" aria-label="${esc(T.tagSim)}" role="img"></canvas><canvas id="fx"></canvas><img id="real" alt="${esc(T.tagReal)}">
   <div class="hud tl"><span class="tag" id="tag"><i></i><span></span></span></div>
   <div class="hud bl"><b id="lname"></b><span id="lplace"></span></div>
   <div class="hud br"><output id="tout" for="tod">13:00</output><span id="phase"></span></div></div>
  <div class="ctl"><div><p class="lbl">${T.lSeason}</p><div class="seg" role="group" aria-label="${esc(T.lSeason)}">${["spring","summer","autumn","winter"].map(s=>`<button type="button" data-s="${s}" aria-pressed="${s===st.lab.season}">${T[s]}</button>`).join("")}</div></div>
   <div><p class="lbl"><label for="tod">${T.lTime}</label></p><div class="track"><div class="day" id="day"></div><input id="tod" type="range" min="5" max="23.5" step="0.25" value="${st.lab.time}"></div>
    <div class="ticks"><span>05:00</span><span id="sunt"></span><span>23:30</span></div>
    <div class="pre"><button type="button" data-t="morning">${T.pMorning}</button><button type="button" data-t="noon">${T.pNoon}</button><button type="button" data-t="dusk">${T.pDusk}</button><button type="button" data-t="evening">${T.pEvening}</button>
     <button type="button" class="play" id="play">▶ ${T.play}</button><span class="gap"></span>
     <button type="button" class="ghost" id="orig" aria-pressed="false">${T.orig}</button><button type="button" class="ghost" id="realb" aria-pressed="false" hidden>${T.realDusk}</button></div></div></div></div>
  <p class="note" id="lnote"><a class="tlink" id="lopen" href="#work">${T.openPj} →</a> &nbsp; ${T.inTbilisi}.</p>
  <div class="truth"><div><h3><i style="background:#42c36b"></i>${T.t1h}</h3><p>${T.t1p}</p></div><div><h3><i style="background:var(--acc)"></i>${T.t2h}</h3><p>${T.t2p}</p></div><div><h3><i style="background:#8f8d88"></i>${T.t3h}</h3><p>${T.t3p}</p></div></div>
 </section></div>`;
}
function vStudio(){
 const rec=["khashuri","zestaponi","registry","udabno"].map(P);
 return `<section class="wrap phead"><p class="eyebrow">${T.stEyebrow}</p><h1>${T.stTitle}</h1><p class="lead">${T.stLead}</p></section>
 <section class="wrap"><div class="split"><img src="${img("tianeti0")}" alt="${esc(L(P("tianeti").name))}"><img src="${img("akhalkalaki2")}" alt="${esc(L(P("akhalkalaki").name))}"></div></section>
 <section class="band"><div class="wrap two"><div class="sticky"><h2>${T.apTitle}</h2></div><div class="rows">${[1,2,3,4].map(i=>`<div class="rowi"><h3>${T["a"+i+"h"]}</h3><p>${T["a"+i+"p"]}</p></div>`).join("")}</div></div></section>
 <section class="band sect"><div class="wrap"><div class="head"><h2>${T.tmTitle}</h2></div><div class="team">${D.team.map(m=>`<div class="mem"><div class="ini" aria-hidden="true">${L(m.n).split(" ").map(w=>w[0]).join("")}</div><h3>${L(m.n)}</h3><span>${L(m.r)}</span></div>`).join("")}</div><p class="note" style="font-size:15px">${T.tmNote}</p></div></section>
 <section class="band"><div class="wrap two"><div class="sticky"><h2>${T.rcTitle}</h2><p class="lead" style="margin-top:18px">${T.rcLead}</p></div><div class="rows">${rec.map(p=>`<div class="rowi"><h3><a href="#p-${p.id}" style="text-decoration:none">${L(p.name)}</a></h3><p>${L(p.facts).slice(-1)[0][1]}</p></div>`).join("")}</div></div></section>${ctaBand()}`;
}
function vServices(){
 return `<section class="wrap phead"><p class="eyebrow">${T.nSvc}</p><h1>${T.svTitle}</h1><p class="lead">${T.svLead}</p></section>
 <section class="wrap" style="padding-bottom:clamp(48px,7vw,104px)"><div class="svc">${[1,2,3,4,5,6].map(i=>`<div><svg viewBox="0 0 40 40"><path d="${SVG_ICONS[i-1]}"/></svg><h3>${T["s"+i+"h"]}</h3><p>${T["s"+i+"p"]}</p><ul>${T["s"+i+"l"].map(x=>`<li>${x}</li>`).join("")}</ul></div>`).join("")}</div><p class="note">${T.svNote}</p></section>
 <section class="band night"><div class="wrap two"><div class="sticky"><h2>${T.prTitle}</h2></div><div class="rows">${[1,2,3,4,5].map(i=>`<div class="rowi"><h3><span class="ph">0${i}</span>${T["p"+i]}</h3><p>${T["p"+i+"p"]}</p></div>`).join("")}</div></div></section>${ctaBand()}`;
}
function vJoin(){
 return `<section class="wrap phead"><p class="eyebrow">${T.jEyebrow}</p><h1>${T.jTitle}</h1><p class="lead">${T.jLead}</p></section>
 <section class="wrap" style="padding-bottom:clamp(48px,7vw,104px)"><div class="join">${[1,2,3,4].map(i=>`<div class="jc"><h3>${T["j"+i+"h"]}</h3><p>${T["j"+i+"p"]}</p><ul>${T["j"+i+"l"].map(x=>`<li>${x}</li>`).join("")}</ul><a class="tlink" href="#contact" data-who="${i<3?1:i===3?2:3}">${T.jBtn} →</a></div>`).join("")}</div>
 <p class="note" style="font-size:16px">${T.jNote} <a href="mailto:${D.contact.email}"><b>${D.contact.email}</b></a></p></section>
 <section class="wrap" style="padding-bottom:clamp(48px,7vw,104px)"><div class="split"><img src="${img("stepantsminda1")}" alt="${esc(L(P("stepantsminda").name))}"><img src="${img("registry6")}" alt="${esc(L(P("registry").name))}"></div></section>`;
}
const posts=()=>M.posts.slice().sort((x,y)=>y.d.localeCompare(x.d));
const pcard=n=>`<a class="card" href="#n-${n.id}"><div class="pic"><img src="${img(n.cover)}" alt="" loading="lazy"></div>
 <div class="meta"><span>${T.kd[n.kind]}</span><span>${L(n.date)}</span></div><h3>${L(n.title)}</h3><p class="pl">${L(n.text)[0]}</p></a>`;
function vPartners(){
 const row=x=>`<div class="rowi"><h3><span class="ph">${L(x.r)}</span>${L(x.n)}</h3><p>${L(x.t)}${x.to?` <a class="tlink" style="white-space:nowrap" href="${x.to}">${T.paSee} →</a>`:""}</p></div>`;
 return `<section class="wrap phead"><p class="eyebrow">${T.nPartners}</p><h1>${T.paTitle}</h1><p class="lead">${T.paLead}</p></section>
 <section class="band" style="padding-top:0"><div class="wrap two"><div class="sticky"><h2>${T.paClients}</h2></div><div class="rows">${M.partners.clients.map(row).join("")}</div></div></section>
 <section class="band sect"><div class="wrap two"><div class="sticky"><h2>${T.paPartners}</h2></div><div class="rows">${M.partners.partners.map(row).join("")}</div></div>
  <div class="wrap"><p class="note">${T.paNote}</p></div></section>
 <section class="band cta-band"><div class="wrap in"><div><h2>${T.paJoinT}</h2><p>${T.paJoinP}</p></div><a class="btn" href="#join">${T.paJoinB} <span class="ar">→</span></a></div></section>`;
}
function vNews(){
 return `<section class="wrap phead"><p class="eyebrow">${T.nNews}</p><h1>${T.nwTitle}</h1><p class="lead">${T.nwLead}</p></section>
 <section class="wrap" style="padding-bottom:clamp(48px,7vw,112px)"><div class="cards news">${posts().map(pcard).join("")}</div></section>${ctaBand()}`;
}
function vPost(id){
 const all=posts(),n=all.find(x=>x.id===id);if(!n)return vNews();
 const i=all.indexOf(n),pv=all[(i-1+all.length)%all.length],nx=all[(i+1)%all.length];
 return `<section class="wrap phead post"><p class="eyebrow"><a href="#news" style="text-decoration:none">← ${T.nwBack}</a> &nbsp;·&nbsp; ${T.kd[n.kind]} &nbsp;·&nbsp; ${L(n.date)}</p><h1>${L(n.title)}</h1></section>
 <section class="wrap post" style="padding-bottom:clamp(48px,7vw,104px)"><img class="pimg" src="${img(n.cover)}" alt="">
  <div class="pj-body">${L(n.text).map(x=>`<p>${x}</p>`).join("")}<p><a class="btn" href="${n.to}">${T.nwOpen} <span class="ar">→</span></a></p></div>
  <div class="pn" style="margin-top:clamp(32px,4vw,56px)"><a href="#n-${pv.id}"><span>← ${T.prev.split(" ")[0]}</span><b>${L(pv.title)}</b></a><a href="#n-${nx.id}"><span>${T.next.split(" ")[0]} →</span><b>${L(nx.title)}</b></a></div></section>`;
}
function vContact(){
 const c=D.contact;
 return `<section class="wrap phead"><p class="eyebrow">${T.cEyebrow}</p><h1>${T.cTitle}</h1><p class="lead">${T.cLead}</p></section>
 <section class="wrap cgrid" style="padding-bottom:clamp(48px,7vw,112px)">
  <dl class="clist"><div><dt>${T.cEmail}</dt><dd><a href="mailto:${c.email}">${c.email}</a></dd></div><div><dt>${T.cPhone}</dt><dd><a href="tel:${tel()}">${c.phone}</a></dd></div>
   <div><dt>${T.cOffice}</dt><dd>${T.cCity}</dd></div><div><dt>${T.cWeb}</dt><dd><a href="${c.webUrl}" target="_blank" rel="noopener">${c.web}</a></dd></div>
   <div><dt>Architizer</dt><dd><a href="${c.architizer}" target="_blank" rel="noopener">architizer.com/firms/mhd-group</a></dd></div><div><dt>Facebook</dt><dd><a href="${c.facebook}" target="_blank" rel="noopener">MHD Group</a></dd></div></dl>
  <form class="form" id="brief" novalidate><h3>${T.fmTitle}</h3>
   <fieldset class="fld"><legend>${T.fmWho}</legend><div class="who">${T.who.map((w,i)=>`<button class="chip" type="button" data-w="${i}" aria-pressed="${i===(st.who||0)}">${w}</button>`).join("")}</div></fieldset>
   <div class="f2"><div class="fld"><label for="b-name">${T.fmName}</label><input id="b-name" autocomplete="name"></div><div class="fld"><label for="b-reach">${T.fmReach}</label><input id="b-reach"></div></div>
   <div class="f2"><div class="fld"><label for="b-kind">${T.fmKind}</label><select id="b-kind">${T.kinds.map(k=>`<option>${k}</option>`).join("")}</select></div><div class="fld"><label for="b-when">${T.fmWhen}</label><select id="b-when">${T.whens.map(k=>`<option>${k}</option>`).join("")}</select></div></div>
   <div class="f2"><div class="fld"><label for="b-where">${T.fmWhere}</label><input id="b-where"></div><div class="fld"><label for="b-size">${T.fmSize}</label><input id="b-size" placeholder="${T.fmSizePh}"></div></div>
   <div class="fld"><label for="b-msg">${T.fmMsg}</label><textarea id="b-msg"></textarea></div>
   <div class="fld"><label for="b-out">${T.fmOut}</label><div class="out" id="b-out" tabindex="0"></div></div>
   <div class="acts"><button class="btn pri" type="button" id="b-copy">${T.copy}</button><a class="btn" id="b-mail" href="mailto:${c.email}">${T.mail}</a><a class="btn" href="${c.facebook}" target="_blank" rel="noopener">${T.fb}</a></div>
   <p class="ok" id="b-ok" role="status">${c.email}</p></form></section>`;
}

/* ---------- behaviours ---------- */
let light=null,fxRaf=0,playRaf=0;
function sunTimes(){const s=MHDLight.SUN[st.lab.season];return s;}
function labProject(){return P(st.lab.pid)||D.projects.find(p=>p.lab);}
function labUi(){
 const p=labProject(),g=light.set({season:st.lab.season,time:st.lab.time,orig:st.lab.orig}),s=sunTimes();
 $("#tout").textContent=hhmm(st.lab.time);$("#phase").textContent=T.ph[MHDLight.phase(g,st.lab.time)]+" · "+T[st.lab.season];
 $("#tod").value=st.lab.time;$("#tod").setAttribute("aria-valuetext",hhmm(st.lab.time));
 const pc=t=>((t-5)/18.5*100).toFixed(1)+"%";
 $("#day").style.background=`linear-gradient(90deg,#141a33 0%,#2a3560 ${pc(s.sr-1)},#ff9a5c ${pc(s.sr)},#9cc7ee ${pc(s.sr+1.3)},#9cc7ee ${pc(s.ss-1.3)},#ff8a4c ${pc(s.ss)},#2a3560 ${pc(s.ss+1)},#0f1428 100%)`;
 $("#sunt").textContent=`${T.sunrise} ${hhmm(s.sr)} · ${T.sunset} ${hhmm(s.ss)}`;
 $$(".seg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===st.lab.season));
 $$(".pick").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p===p.id));
 const real=st.lab.real&&p.dusk;$("#stage").classList.toggle("showreal",!!real);
 const tag=$("#tag");tag.classList.toggle("real",!!(real||st.lab.orig));tag.lastElementChild.textContent=real?T.tagReal:st.lab.orig?T.tagOrig:T.tagSim;
 $("#orig").setAttribute("aria-pressed",st.lab.orig);$("#realb").setAttribute("aria-pressed",!!real);$("#realb").hidden=!p.dusk;
 $("#lname").textContent=L(p.name);$("#lplace").textContent=L(p.place)+(p.alt!=null?" · "+fmtAlt(p.alt)+" m":"");
 $("#lopen").href="#p-"+p.id;
 snowFx();
}
async function labLoad(){
 const p=labProject();st.lab.pid=p.id;
 if(p.dusk)$("#real").src=img(p.dusk);else st.lab.real=false;
 try{await light.load(img(p.lab),img(p.lab+"-mask"),D.lab[p.lab].skyRef);}catch(e){}
 if(!light.webgl){const n=$("#lnote");if(n&&!n.dataset.w){n.dataset.w=1;n.append(" "+T.noGl);}}
 light.set({season:st.lab.season,instant:true});labUi();
}
function snowFx(){
 const c=$("#fx");if(!c)return;const on=st.lab.season==="winter"&&!st.lab.orig&&!(st.lab.real&&labProject().dusk)&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
 cancelAnimationFrame(fxRaf);const x=c.getContext("2d");
 if(!on){x.clearRect(0,0,c.width,c.height);return;}
 const r=c.getBoundingClientRect();c.width=r.width;c.height=r.height;
 const fl=Array.from({length:90},()=>({x:Math.random()*c.width,y:Math.random()*c.height,r:.8+Math.random()*2.1,v:.5+Math.random()*1.3,d:Math.random()*6.28}));
 const step=()=>{if(!document.body.contains(c))return;x.clearRect(0,0,c.width,c.height);x.fillStyle="rgba(255,255,255,.8)";
  fl.forEach(f=>{f.y+=f.v;f.d+=.02;f.x+=Math.sin(f.d)*.5+.25;if(f.y>c.height){f.y=-4;f.x=Math.random()*c.width;}if(f.x>c.width)f.x=0;x.globalAlpha=.35+f.r/4;x.beginPath();x.arc(f.x,f.y,f.r,0,6.3);x.fill();});
  fxRaf=requestAnimationFrame(step);};step();
}
function stopPlay(){cancelAnimationFrame(playRaf);st.lab.playing=0;const b=$("#play");if(b)b.textContent="▶ "+T.play;}
function bindLight(){
 light=MHDLight.create($("#lc"));labLoad();
 $$(".pick").forEach(b=>b.onclick=()=>{stopPlay();st.lab.pid=b.dataset.p;st.lab.orig=false;st.lab.real=false;labLoad();});
 $$(".seg button").forEach(b=>b.onclick=()=>{st.lab.season=b.dataset.s;st.lab.orig=false;st.lab.real=false;labUi();});
 $("#tod").oninput=e=>{stopPlay();st.lab.time=+e.target.value;st.lab.real=false;labUi();};
 $$(".pre [data-t]").forEach(b=>b.onclick=()=>{stopPlay();const s=sunTimes();const q=v=>Math.round(v*4)/4;
  st.lab.time={morning:q(s.sr+1.25),noon:13,dusk:q(s.ss+.4),evening:Math.min(23.5,q(s.ss+1.75))}[b.dataset.t];st.lab.orig=false;st.lab.real=false;labUi();});
 $("#orig").onclick=()=>{st.lab.orig=!st.lab.orig;st.lab.real=false;labUi();};
 $("#realb").onclick=()=>{st.lab.real=!st.lab.real;st.lab.orig=false;labUi();};
 $("#play").onclick=()=>{if(st.lab.playing){stopPlay();return;}st.lab.playing=1;st.lab.orig=false;st.lab.real=false;$("#play").textContent="■ "+T.stop;
  let t0=null;const from=5,dur=16000;const step=ts=>{if(!st.lab.playing||!$("#tod"))return;if(t0==null)t0=ts;const k=Math.min(1,(ts-t0)/dur);st.lab.time=from+k*18.5;labUi();if(k<1)playRaf=requestAnimationFrame(step);else stopPlay();};playRaf=requestAnimationFrame(step);};
}
async function teaser(){
 const tiles=$$("[data-snap]");if(!tiles.length)return;
 try{const c=document.createElement("canvas"),lt=MHDLight.create(c);if(!lt.webgl)return;
  await lt.load(img("stepantsminda5"),img("stepantsminda5-mask"),D.lab.stepantsminda5.skyRef);
  const tm={spring:8,summer:13,autumn:18.35,winter:19};
  tiles.forEach(t=>{const u=lt.snap(t.dataset.snap,tm[t.dataset.snap]);if(u&&document.body.contains(t))t.src=u;});}catch(e){}
}
function bindWork(){
 $$(".filters [data-f]").forEach(b=>b.onclick=()=>{st.filter=b.dataset.f;render(false);});
 $("#fbuilt").onclick=()=>{st.built=!st.built;render(false);};
}
let lbList=[],lbK=0,lbName="";
function lbShow(k){lbK=(k+lbList.length)%lbList.length;$("#lbi").src=img(lbList[lbK]);$("#lbi").alt=lbName;$("#lbc").textContent=lbName+" · "+(lbK+1)+" / "+lbList.length;}
function bindProject(id){
 const p=P(id);if(!p)return bindWork();lbList=p.gallery;lbName=L(p.name);
 $$(".gal button").forEach(b=>b.onclick=()=>{lbShow(+b.dataset.k);$("#lb").showModal();});
 const ba=$("#ba");if(ba)ba.querySelector("input").oninput=e=>ba.style.setProperty("--p",e.target.value+"%");
 $$(".mtabs .chip").forEach(b=>b.onclick=()=>{$$(".mtabs .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));$$(".mstage img").forEach((im,k)=>im.classList.toggle("on",k===+b.dataset.m));});
 const l=$("[data-lab]");if(l)l.onclick=()=>{st.lab.pid=l.dataset.lab;st.lab.orig=false;st.lab.real=false;};
}
function bindJoin(){$$("[data-who]").forEach(a=>a.onclick=()=>{st.who=+a.dataset.who;});}
function bindContact(){
 const ids=["name","reach","kind","when","where","size","msg"],el=k=>$("#b-"+k);
 const saved=st.brief||{};ids.forEach(k=>{if(saved[k]!=null){if(el(k).tagName==="SELECT")el(k).selectedIndex=saved[k];else el(k).value=saved[k];}});
 const build=()=>{const v={};ids.forEach(k=>v[k]=el(k).tagName==="SELECT"?el(k).selectedIndex:el(k).value.trim());st.brief=v;
  const lines=[T.mHello,"",T.mIam+": "+T.who[st.who||0].toLowerCase()+(v.name?" ("+v.name+")":"")+"."];
  if(v.kind>0)lines.push(T.mKind+": "+T.kinds[v.kind]);if(v.where)lines.push(T.mWhere+": "+v.where);if(v.size)lines.push(T.mSize+": "+v.size);
  lines.push(T.mWhen+": "+T.whens[v.when]);if(v.msg)lines.push("",v.msg);if(v.reach)lines.push("",T.mReach+": "+v.reach);if(v.name)lines.push("",v.name);
  const txt=lines.join("\n");$("#b-out").textContent=txt;
  $("#b-mail").href="mailto:"+D.contact.email+"?subject="+encodeURIComponent("MHD Group: "+T.kinds[v.kind])+"&body="+encodeURIComponent(txt);return txt;};
 ids.forEach(k=>el(k).addEventListener("input",build));
 $$(".who .chip").forEach(b=>b.onclick=()=>{st.who=+b.dataset.w;$$(".who .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));build();});
 $("#brief").onsubmit=e=>e.preventDefault();
 $("#b-copy").onclick=async()=>{const txt=build();try{await navigator.clipboard.writeText(txt);$("#b-ok").textContent=T.copied;}
  catch(e){const r=document.createRange();r.selectNodeContents($("#b-out"));const s=getSelection();s.removeAllRanges();s.addRange(r);$("#b-ok").textContent=T.copyFail;}};
 build();
}

/* ---------- router ---------- */
const TITLES={home:"nHome",work:"nWork",light:"nLight",studio:"nStudio",services:"nSvc",partners:"nPartners",news:"nNews",join:"nJoin",contact:"nContact"};
let lastRoute=null;
function route(){const h=(location.hash||"#home").slice(1);if(TITLES[h])return h;if(h.startsWith("p-")&&P(h.slice(2)))return h;if(h.startsWith("n-")&&M.posts.some(x=>x.id===h.slice(2)))return h;return "home";}
function render(scroll){
 const r=route();stopPlay();cancelAnimationFrame(fxRaf);
 header(r);footer();fab();const v=$("#view");
 if(r==="home"){v.innerHTML=vHome();teaser();}
 else if(r==="work"){v.innerHTML=vWork();bindWork();}
 else if(r==="light"){v.innerHTML=vLight();bindLight();}
 else if(r==="studio")v.innerHTML=vStudio();
 else if(r==="services")v.innerHTML=vServices();
 else if(r==="partners")v.innerHTML=vPartners();
 else if(r==="news")v.innerHTML=vNews();
 else if(r.startsWith("n-"))v.innerHTML=vPost(r.slice(2));
 else if(r==="join"){v.innerHTML=vJoin();bindJoin();}
 else if(r==="contact"){v.innerHTML=vContact();bindContact();}
 else{v.innerHTML=vProject(r.slice(2));bindProject(r.slice(2));}
 if(scroll&&lastRoute!==null&&lastRoute!==r){window.scrollTo(0,0);}
 lastRoute=r;
}
$("#lbx").onclick=()=>$("#lb").close();$("#lbp").onclick=()=>lbShow(lbK-1);$("#lbf").onclick=()=>lbShow(lbK+1);
$("#lb").addEventListener("click",e=>{if(e.target===$("#lb"))$("#lb").close();});
document.addEventListener("keydown",e=>{if(!$("#lb").open)return;if(e.key==="ArrowLeft")lbShow(lbK-1);if(e.key==="ArrowRight")lbShow(lbK+1);});
window.addEventListener("hashchange",()=>render(true));
window.addEventListener("resize",()=>{if($("#fx"))snowFx();});
const th=store.get("mhd-theme");if(th==="dark"||th==="light")document.documentElement.setAttribute("data-theme",th);
document.documentElement.lang=st.lang;
render(false);
})();

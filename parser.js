(function(root){
const norm=s=>String(s).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي');
const words={'واحد':1,'الواحده':1,'الواحدة':1,'وحده':1,'اثنين':2,'الثانيه':2,'الثانية':2,'ثنتين':2,'ثلاث':3,'ثلاثه':3,'ثلاثة':3,'الثالثه':3,'الثالثة':3,'اربع':4,'اربعة':4,'الاربعه':4,'الرابعه':4,'الرابعة':4,'خمس':5,'خمسة':5,'الخامسة':5,'ست':6,'ستة':6,'السادسة':6,'سبع':7,'سبعة':7,'السابعة':7,'ثمان':8,'ثمانية':8,'الثامنة':8,'تسع':9,'تسعة':9,'التاسعة':9,'عشر':10,'عشرة':10,'العاشرة':10,'احدى عشرة':11,'الحادية عشرة':11,'اثنا عشر':12,'الثانية عشرة':12};
const local=d=>{const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`};
function parse(raw,now=new Date()){
 let s=norm(raw).trim(), date=new Date(now), hasDay=false, hasTime=false, note='', remove=[];
 let rel=s.match(/بعد\s+(\d+)\s*(دقيقه|دقيقة|دقائق|ساعه|ساعة|ساعات|يوم|ايام)|بعد\s+(ساعتين|ساعة|ساعه|نصف ساعة|نص ساعة|يومين)/);
 if(rel){let amount=rel[1]?+rel[1]:({'ساعتين':2,'ساعة':1,'ساعه':1,'نصف ساعة':.5,'نص ساعة':.5,'يومين':2}[rel[3]]);let unit=rel[2]||rel[3];if(/يوم|ايام/.test(unit)){date.setDate(date.getDate()+amount);hasDay=true;hasTime=true}else{date=new Date(+now+amount*(/دقيق/.test(unit)?60000:3600000));hasDay=hasTime=true}remove.push(rel[0]);}
 if(!rel){let iso=s.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);if(iso){let d=new Date(+iso[1],+iso[2]-1,+iso[3]);if(d.getMonth()===+iso[2]-1&&d.getDate()===+iso[3]){date=d;hasDay=true;remove.push(iso[0])}}
 let day=s.match(/بعد (?:بكرا|بكره|بكرة|غدا)|اليوم|بكرا|بكره|بكرة|غدا|الاحد|الاثنين|الثلاثاء|الاربعاء|الخميس|الجمعة|السبت/);
 if(!hasDay&&day){const days=['الاحد','الاثنين','الثلاثاء','الاربعاء','الخميس','الجمعة','السبت'];let offset=day[0].startsWith('بعد')?2:day[0]==='اليوم'?0:/بكر|غدا/.test(day[0])?1:(days.indexOf(day[0])-now.getDay()+7)%7;date.setDate(date.getDate()+offset);hasDay=true;remove.push(day[0]);}
 let t=s.match(/(?:الساعة|الساعه)\s*([0-9]{1,2})(?::([0-9]{2}))?\s*(ونص|ونصف|وربع)?\s*(صباحا|صباح|مساء|مساءا|عصرا|العصر|ظهرا|الظهر|ليلا|الليل|ص|م)?(?=\s|$|[،,.])/);
 if(!t){let names=Object.keys(words).sort((a,b)=>b.length-a.length).join('|');let w=s.match(new RegExp('(?:الساعة|الساعه)\\s*('+names+')\\s*(ونص|ونصف|وربع)?\\s*(صباحا|صباح|مساء|مساءا|عصرا|العصر|ظهرا|الظهر|ليلا|الليل)?(?=\\s|$|[،,.])'));if(w)t=[w[0],String(words[w[1]]),undefined,w[2],w[3]];}
 if(t){let h=+t[1],m=t[2]?+t[2]:t[3]==='وربع'?15:t[3]?30:0;const mer=t[4];if(h<=23&&m<=59){if(mer){if(/مس|عصر|ظهر|ليل|^م$/.test(mer)&&h<12)h+=12;else if(/صباح|^ص$/.test(mer)&&h===12)h=0;hasTime=true}else if(h>12||h===0)hasTime=true;else note='حدد صباحًا أو مساءً قبل اعتماد الموعد.';date.setHours(h,m,0,0);remove.push(t[0]);}}
 }
 if(!hasTime&&!note&&hasDay)note='تم تحديد اليوم فقط؛ اختر ساعة التذكير.';
 if(/قبل|هجري|رمضان|شوال|محرم|ذي الحجة|ذي القعدة|ربيع|جمادى|رجب|شعبان/.test(s))note='تحقق من الموعد يدويًا؛ المدد النسبية قبل موعد والتواريخ الهجرية لا تُحسب تلقائيًا.';
 let title=s;for(const x of remove)title=title.replace(x,' ');title=title.replace(/^(?:ابي(?:ك)?|ابغاك|ابغي|ابغا|اريد|لو سمحت)\s+/,'').replace(/^(?:ذكرني(?: ب)?|سجل(?: لي)?|اضف|لا تنسي(?: اني)?|عندي(?: اني)?|لازم)\s*/,'').replace(/^(?:اني|ان)\s+/,'').trim();
 const substitutions=[[/^اراجع\s*/, 'مراجعة '],[/^اتابع\s*/,'متابعة '],[/^ارسل\s*/,'إرسال '],[/^اكلم\s*/,'التواصل مع '],[/^اتصل (?:علي|ب)\s*/,'الاتصال بـ '],[/^اكتب\s*/,'إعداد '],[/^اسدد\s*/,'سداد '],[/^ارفع\s*/,'رفع ']];for(const [r,v] of substitutions)title=title.replace(r,v);
 title=title.replace(/\s+/g,' ').replace(/^[،,. ]+|[،,. ]+$/g,'').trim()||raw.trim();
 let category=/قضية|قضايا|جلسة|جلسه|حكم|احكام|اعتراض|دعوي|مخالفة|مخالفه|محكمة|محكمه|صك/.test(s)?'قضايا':/عقد|اتفاقية|اتفاقيه|راي قانوني|مذكرة|مذكره/.test(s)?'عقود وآراء':/اجتماع|لقاء/.test(s)?'اجتماعات':/عميل|شركة|شركه|ايميل|اتصال/.test(s)?'عملاء':'عام';
 let priority=/عاجل|ضروري|مهلة|مهله|اخر موعد|جلسة|جلسه|اعتراض/.test(s)?'high':'normal';
 if(hasTime&&date<now&&!hasDay){note='الوقت المقترح مضى اليوم؛ اختر تاريخًا مناسبًا.';}
 if(hasTime&&date<now&&hasDay)note='الموعد المقترح في الماضي؛ تحقق منه.';
 return {title,category,priority,due:hasTime?local(date):'',note,raw};
}
root.MueenParser={parse,local};if(typeof module!=='undefined')module.exports=root.MueenParser;
})(typeof window==='undefined'?globalThis:window);

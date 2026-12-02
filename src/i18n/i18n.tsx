import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  he: {
    translation: {
      common: {
        save: "שמור",
        total: "סה״כ"
      },

      nav: {
        home: "ראשי",
        shifts: "משמרות",
        stats: "נתונים",
        settings: "הגדרות",
        LogoutButton:"התנתקות"
      },

      shift: {
        addShift: "הוסף משמרת",
        salary: "שכר",
        start: "התחלה",
        end: "סוף"
      },

      greeting: {
        morning: "בוקר טוב",
        afternoon: "צהריים טובים",
        evening: "ערב טוב"
      },

      dashboard: {
        completeProfileTitle: "השלם את הפרופיל שלך",
        completeProfileSubtitle: "לחישוב מדויק של נטו, מס ונקודות זיכוי",
        settingsButton: "הגדר",

        grossTitle: "ברוטו חודשי",
        grossSubtitle: "סה״כ השתכרות החודש",

        netTitle: "נטו חודשי",
        netSubtitle: "אחרי ניכויים",
        netSubtitleApprox: "הערכה לפי שיעורי {{year}}",

        creditsTitle: "נקודות זיכוי",
        creditsSubtitle: "חסכון ₪{{value}} לחודש",

        deductionsTitle: "ניכויים",
        deductionsSubtitle: "מס + ביטוח לאומי + בריאות + פנסיה",
        AverageTitle: "ממוצע שעתי",
        AverageSubtitle: "ממוצע הכנסה לשעה",
        hoursTitle: "שעות עבודה",
        hoursSubtitle: "סה״כ שעות החודש",
        jobGrossSubtitle: "השתכרות החודש ב{{job}}",
        breakdownTitle: "לפי עבודה",
        breakdownRow: "{{hours}} ש׳ · {{gross}}",
        noJob: "ללא עבודה",
        netAllOnly: "נטו וניכויים מוצגים רק ב״הכל״, כי הם תלויים בסך ההכנסה מכל העבודות",
        overtimeTitle: "שעות נוספות",
        overtimeSubtitle: "החודש, לפי שיעור",
        overtimeRow: "{{pct}}%"
      },

      auth: {
        welcomeBack: "ברוך הבא ל Oras 👋",
        createAccount: "צור חשבון חדש",
        loginSubtitle: "התחבר לחשבון שלך",
        signupSubtitle: "הצטרף ועקוב אחרי המשמרות שלך",
        email: "אימייל",
        password: "סיסמה",
        passwordPlaceholder: "לפחות 6 תווים",
        firstName: "שם פרטי",
        lastName: "שם משפחה",
        login: "התחבר",
        signup: "הירשם",
        loading: "...",
        noAccount: "אין לך חשבון? הירשם",
        haveAccount: "כבר יש לך חשבון? התחבר",
        errorFillFields: "נא למלא אימייל וסיסמה",
        errorPasswordShort: "הסיסמה חייבת להיות לפחות 6 תווים",
        errorInvalidCredentials: "אימייל או סיסמה שגויים",
        errorFillNames: "נא למלא שם פרטי ושם משפחה",
        errorSignup: "שגיאה בהרשמה, נסה שוב",
        successVerification: "נשלח אימייל אימות! בדוק תיבת דואר",

        forgotPassword: "שכחת סיסמה?",
        forgotTitle: "איפוס סיסמה",
        forgotSubtitle: "הזן את האימייל שלך ונשלח לך קישור לאיפוס",
        sendResetLink: "שלח קישור לאיפוס",
        backToLogin: "חזרה להתחברות",
        errorFillEmail: "נא למלא כתובת אימייל",
        errorResetFailed: "שגיאה בשליחת הקישור, נסה שוב",
        successResetSent: "קישור לאיפוס סיסמה נשלח! בדוק את תיבת הדואר שלך",

        resetTitle: "בחר סיסמה חדשה",
        resetSubtitle: "בחר סיסמה חדשה לחשבון שלך",
        newPassword: "סיסמה חדשה",
        confirmPassword: "אימות סיסמה",
        errorPasswordsMismatch: "הסיסמאות אינן תואמות",
        successPasswordUpdated: "הסיסמה עודכנה בהצלחה! מעביר אותך פנימה...",
        updatePassword: "עדכן סיסמה"
      },

      shiftForm: {
        job: "עבודה",
        noJob: "ללא עבודה",
        addJobHint: "אפשר להוסיף עבודות (שכר, עיר, תוספת שבת) בהגדרות",
        date: "תאריך",
        shiftHoursLabel: "שעות המשמרת",
        start: "התחלה",
        end: "סוף",
        hoursWorked: "{{hours}} שעות עבודה",
        salary: "שכר",
        hourly: "לפי שעה",
        dailyTotal: "סה״כ יומי",
        perHour: "לשעה",
        holidaySuffix: "שבת / חג",
        baseSalary: "שכר בסיס",
        tip: "טיפ",
        optional: "אופציונלי",
        tipsPlaceholder: "סה״כ טיפים",
        totalIncome: "סה״כ הכנסה",
        breakdown: "₪{{salary}} שכר + ₪{{tips}} טיפים",
        saveShift: "שמור משמרת",
        saveChanges: "שמור שינויים",
        saving: "שומר...",
        alertEnterTimes: "אנא הכנס שעות משמרת",
        alertSameTimes: "שעת ההתחלה והסיום זהות",
        alertEnterHourlyRate: "אנא הכנס שכר לשעה",
        alertEnterTotalSalary: "אנא הכנס שכר כולל",
        errorSaveFailed: "שגיאה בשמירת המשמרת, נסה שוב"
      },

      jobs: {
        title: "העבודות שלי",
        defaultName: "עבודה ראשית",
        premiumUnset: "תוספת שבת: לא הוגדר",
        notSet: "לא הוגדר",
        premiumUnsetHint: "עוד לא הוגדר. נשאל אותך במשמרת השבת הראשונה",
        hint: "לכל עבודה שכר, עיר (לזמני שבת) ומדיניות תוספת שבת משלה",
        empty: "עוד לא הוספת עבודה",
        add: "+ הוסף עבודה",
        namePlaceholder: "שם העבודה / המעסיק",
        ratePlaceholder: "שכר לשעה",
        city: "עיר (לזמני כניסת ויציאת שבת)",
        paysPremium: "המעסיק משלם 150% בשבת",
        paysPremiumHint: "ברירת המחדל למשמרות בעבודה הזו",
        premiumOn: "תוספת שבת",
        premiumOff: "ללא תוספת שבת",
        edit: "עריכה",
        archive: "העבר לארכיון",
        restore: "שחזר",
        archivedTag: "בארכיון",
        showArchived: "הצג ארכיון ({{count}})",
        hideArchived: "הסתר ארכיון",
        save: "שמור",
        cancel: "ביטול",
        done: "סיום",
        errorNameRequired: "אנא הכנס שם לעבודה",
        errorRate: "שכר לשעה לא תקין",
        errorSaveFailed: "שגיאה בשמירת העבודה, נסה שוב",
        pension: "חיסכון לפנסיה",
        pensionHint: "חיסכון שלך. {{pct}}% יורדים מהמשכורת ונכנסים לקרן הפנסיה, והמעסיק מוסיף עוד. בזכות זה גם יורד לך קצת פחות מס.",
        pensionPct: "כמה אחוז יורדים מהמשכורת שלך",
        pensionOffHint: "כבוי: מהעבודה הזו לא יורד כסף לחיסכון לפנסיה.",
        pensionOn: "פנסיה {{pct}}%",
        pensionOff: "ללא פנסיה",
        errorPensionPct: "אחוז פנסיה לא תקין (0–20)",
        tipsInPayslip: "הטיפים מופיעים בתלוש",
        tipsInPayslipHint: "כבוי = טיפים במזומן מחוץ לתלוש: לא חייבים במס ונוספים לנטו",
        overtimeEnabled: "תשלום שעות נוספות",
        overtimeHint: "שעות מעבר ליום העבודה: השעתיים הראשונות 125%, אחר כך 150% (בשבת 175% / 200%)",
        overtimeOff: "ללא שעות נוספות",
        weekPattern: "שבוע עבודה",
        week5: "5 ימים",
        week6: "6 ימים",
        weekCustom: "מותאם אישית",
        week5Hint: "שבוע של 5 ימים: שעות נוספות אחרי 8:36 ביום, ואחרי 7:36 ביום המקוצר",
        week6Hint: "שבוע של 6 ימים: שעות נוספות אחרי 8 שעות ביום, ואחרי 7 שעות ביום שישי",
        weekCustomHint: "שעות נוספות אחרי מספר השעות שתגדירו, בכל יום עבודה",
        overtimeRates: "השעתיים הנוספות הראשונות: 125%. מהשעה הנוספת השלישית: 150%. בשבת: 175% ו-200%.",
        shortDay: "היום המקוצר (7:36)",
        shortDayAssumption: "לפי החוק, יום אחד בשבוע קצר יותר (7:36). אם אתם יודעים איזה יום זה אצלכם, בחרו אותו.",
        shortDayUnknown: "לא יודע/ת",
        shortDayUnknownHint: "בלי יום מקוצר, השעות הנוספות מחושבות אחרי 8:36 בכל יום. ההבדל הוא לכל היותר שעה בשבוע.",
        shortDayHowToFind: "איך יודעים? בתלוש השכר, או בשאלה למשאבי אנוש: באיזה יום בשבוע השעות הנוספות מתחילות אחרי 7:36?",
        customThreshold: "אחרי כמה שעות ביום מתחילות שעות נוספות?",
        customThresholdHint: "לדוגמה: 8.5 = שמונה וחצי שעות",
        errorThreshold: "הזינו מספר שעות בין 1 ל-24",
        nightNote: "משמרת לילה: לפי החוק, כשלפחות שעתיים מהמשמרת הן בין 22:00 ל-06:00, יום העבודה הרגיל מתקצר ל-7 שעות. לכן השעות הנוספות מתחילות כבר אחרי 7 שעות, במקום אחרי אורך יום העבודה הרגיל שלך.",
        weekdayNames: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"]
      },

      // Payslip lines per job (src/components/PayslipLines). Plain words:
      // see src/i18n/glossary.md before changing.
      payslip: {
        title: "מה עוד יש בתלוש שלך?",
        intro: "חוץ מהשעות, בתלוש יש עוד שורות שמשנות כמה כסף נכנס לך לחשבון. הוסיפו אותן כאן, כדי שהחישוב יתאים לתלוש.",
        savesNow: "כל שינוי כאן נשמר מיד.",
        empty: "הוסיפו את מה שמופיע בתלוש (נסיעות, ארוחות, ביטוחים...) כדי שנראה לך כמה באמת נכנס לחשבון.",
        groupAdded: "מה נוסף לך",
        groupSavings: "החיסכון שלך",
        groupTaken: "מה יורד לך",
        add: "+ להוסיף שורה מהתלוש",
        active: "פעיל",
        thisMonth: "החודש: ₪{{amount}}",
        stoppedAfter: "הופסק אחרי {{month}}",
        showStopped: "להציג מה שהופסק ({{count}})",
        hideStopped: "להסתיר מה שהופסק",
        afterSaveHint: "אחרי השמירה אפשר להוסיף כאן נסיעות, ארוחות, ביטוחים...",
        jobSaved: "העבודה נשמרה ✓ עכשיו אפשר להוסיף מה עוד יש בתלוש: נסיעות, ארוחות, ביטוחים...",
        errorSave: "לא הצלחנו לשמור. נסו שוב.",
        edit: "עריכה",
        treatment: {
          cash: "נכנס לך לחשבון · יורד עליו מס",
          card: "לא נכנס לחשבון (מקבלים בכרטיס) · אבל יורד עליו מס",
          gift: "לא נכנס לחשבון (מקבלים מתנה) · אבל יורד עליו מס",
          nonCash: "לא נכנס לחשבון (לא בכסף) · אבל יורד עליו מס",
          noTax: "נכנס לך לחשבון · בלי מס",
          deduction: "יורד לך מהמשכורת",
          union: "יורד לך מהמשכורת · {{pct}}% מזה מוריד לך מס",
          savings: "יורד מהמשכורת ונכנס לחיסכון שלך"
        },
        live: {
          added: "בערך ₪{{amount}} מזה נכנסים לך לחשבון",
          valueTax: "בגלל זה יורד לך החודש בערך ₪{{amount}} מס",
          unionSaved: "זה מוריד לך החודש בערך ₪{{amount}} מס"
        },
        picker: {
          title: "מה מופיע בתלוש?",
          added: "נוסף לך למשכורת",
          savings: "החיסכון שלך",
          taken: "יורד לך מהמשכורת"
        },
        types: {
          travel: {
            name: "נסיעות",
            desc: "המעסיק מחזיר לך על הנסיעות לעבודה, לפי כל יום שעבדת. הכסף נכנס לך לחשבון, ויורד עליו מס. לפי החוק המעסיק חייב להחזיר עד ₪22.60 ליום (אפשר יותר)."
          },
          meals: {
            name: "ארוחות (סיבוס, תן ביס)",
            desc: "הכסף בכרטיס הארוחות לא נכנס לחשבון, אבל המדינה רואה בו הכנסה, אז יורד עליו מס.",
            note: "אם מקבלים את זה בכסף ולא בכרטיס, הפעילו \"נכנס לחשבון\" למטה."
          },
          recuperation: {
            name: "דמי הבראה",
            desc: "תוספת שמגיעה לך אחרי שנה בעבודה. היא נכנסת לך לחשבון, ויורד עליה מס. בדרך כלל משלמים אותה פעם בשנה. יש מקומות שמשלמים כל חודש."
          },
          bonus: {
            name: "בונוס",
            desc: "נכנס לך לחשבון, ויורד עליו מס."
          },
          holiday_gift: {
            name: "שי לחג",
            desc: "מתנה או שובר לחג. הוא לא נכנס לחשבון, אבל המדינה רואה בו הכנסה, אז יורד עליו מס.",
            note: "הרבה מעסיקים משלמים את המס הזה במקומך. אם כך אצלך, כבו את שני המתגים של המס למטה."
          },
          other_addition: {
            name: "תוספת אחרת",
            desc: "כל תוספת אחרת בתלוש. בדרך כלל היא נכנסת לך לחשבון, ויורד עליה מס."
          },
          keren_hishtalmut: {
            name: "קרן השתלמות",
            desc: "חיסכון שלך. 2.5% יורדים מהמשכורת ונכנסים לקרן, והמעסיק מוסיף עוד. הכסף נשאר שלך."
          },
          disability_insurance: {
            name: "ביטוח אובדן כושר עבודה",
            desc: "ביטוח שמשלם לך אם אין לך אפשרות לעבוד בגלל מחלה או פציעה. אם הוא יורד לך מהמשכורת, הוסיפו את הסכום.",
            note: "הרבה פעמים הביטוח הזה כבר כלול בפנסיה, או שהמעסיק משלם עליו. הוסיפו אותו רק אם יש לו שורה נפרדת בתלוש."
          },
          health_insurance: {
            name: "ביטוח בריאות",
            desc: "ביטוח בריאות דרך העבודה. אם הוא יורד לך מהמשכורת, הוסיפו את הסכום.",
            note: "אם המעסיק משלם עליו, הוא יכול להופיע בתלוש כהכנסה שיורד עליה מס. במקרה כזה הוסיפו אותו ב\"תוספת אחרת\", וכבו את \"נכנס לחשבון\"."
          },
          life_insurance: {
            name: "ביטוח חיים",
            desc: "אם הוא יורד לך מהמשכורת, הוסיפו את הסכום.",
            note: "על חלק מהסכום אפשר לקבל החזר מס. אנחנו לא מחשבים אותו כאן. אפשר לבקש אותו בסוף השנה."
          },
          union_dues: {
            name: "דמי חבר / ועד עובדים",
            desc: "יורד לך מהמשכורת. חצי מהסכום מוריד לך קצת מס.",
            note: "לחברי ארגון ההנחה במס יכולה להיות קצת שונה, אז זו הערכה."
          },
          loan_repayment: {
            name: "החזר הלוואה",
            desc: "יורד לך מהמשכורת. לא משנה את המס."
          },
          meals_deduction: {
            name: "השתתפות בארוחות",
            desc: "החלק שלך בתשלום על הארוחות. יורד לך מהמשכורת."
          },
          other_deduction: {
            name: "משהו אחר שיורד",
            desc: "כל סכום אחר שיורד לך מהמשכורת."
          }
        },
        form: {
          name: "שם (לא חובה)",
          how: "איך מחשבים את הסכום?",
          amountTypes: {
            per_workday: "לכל יום עבודה",
            monthly: "סכום קבוע בחודש",
            percent_of_base: "% מהשכר על השעות (בלי תוספות)",
            per_hour: "לכל שעה",
            one_time: "פעם אחת"
          },
          noExtrasInfo: "בלי תוספת שבת, שעות נוספות וטיפים",
          oneTimeMonth: "באיזה חודש?",
          amount: "סכום",
          cap: "לכל היותר בחודש (לא חובה)",
          capHint: "למשל: נסיעות עד ₪400 בחודש",
          capLine: "לכל היותר בחודש: ₪{{amount}}",
          percentLine: "{{pct}}% מהשכר על השעות (בלי תוספות)",
          advanced: "איך זה משפיע על המס (למתקדמים)",
          isCash: "נכנס לחשבון",
          isCashHint: "כבוי = מקבלים בכרטיס או כמתנה, לא בכסף",
          taxable: "יורד עליו מס הכנסה",
          bl: "יורד עליו ביטוח לאומי ובריאות",
          deductiblePct: "כמה מזה מוריד לך מס (%)",
          source: "לפי מה קבענו? {{site}}",
          reset: "להחזיר להגדרה הרגילה",
          editNote: "השינוי חל מהחודש הזה. החודשים הקודמים לא משתנים.",
          errorAmount: "צריך סכום של 0 ומעלה",
          errorPct: "צריך אחוז בין 0 ל-100"
        },
        remove: {
          title: "להסיר את \"{{name}}\"?",
          stop: "להפסיק מהחודש הזה",
          stopSub: "החודשים הקודמים לא משתנים.",
          delete: "למחוק, הוספתי בטעות",
          deleteSub: "יימחק מכל החודשים, אז גם הסכומים של חודשים קודמים ישתנו.",
          confirmDelete: "למחוק את \"{{name}}\" מכל החודשים? הסכום שנכנס לך לחשבון ישתנה בכל חודש מ-{{from}} ועד היום.",
          addedThisMonth: "להסיר את \"{{name}}\"? הוספת אותו החודש, אז החודשים הקודמים לא משתנים.",
          removeBtn: "להסיר",
          deleteBtn: "למחוק",
          cancel: "ביטול"
        },
        dashboard: {
          title: "מה עוד בתלוש החודש",
          notCash: "(לא בכסף)",
          added: "נוסף ₪{{amount}}",
          taken: "יורד ₪{{amount}}",
          ofSavings: ", מזה ₪{{amount}} לחיסכון שלך",
          subtitle: "כבר חישבנו את זה בסכום שנכנס לחשבון",
          jobNote: "המס מחושב על כל העבודות יחד. כמה נכנס לחשבון רואים ב\"הכל\".",
          deductionsSubtitle: "מס + ביטוח לאומי + בריאות + פנסיה + עוד מהתלוש"
        },
        sites: {
          kolzchut: "כל זכות",
          btl: "ביטוח לאומי",
          gov: "אתר הממשלה (gov.il)"
        }
      },

      shabbat: {
        breakdownPremium: "{{regular}} ש׳ רגילות · {{shabbat}} ש׳ שבת ×1.5",
        breakdownNoPremium: "{{regular}} ש׳ רגילות · {{shabbat}} ש׳ שבת (ללא תוספת)",
        loading: "טוען זמני שבת...",
        loadFailed: "לא הצלחנו לטעון את זמני השבת — הקש לנסות שוב",
        loadFailedSub: "אפשר לשמור בכל זאת. המשמרת תסומן לבדיקה חוזרת ותחושב בינתיים לפי שכר רגיל.",
        waitForTimes: "רגע, טוענים את זמני השבת",
        askJobPremium: "האם העבודה הזו משלמת תוספת שבת (150%)?",
        askJobPremiumSub: "התשובה תישמר לעבודה הזו. אפשר לשנות בהגדרות.",
        yes: "כן",
        no: "לא",
        applyPremium: "תשלום 150% על שעות השבת במשמרת הזו",
        unverified: "זמני השבת לא אומתו",
        savedBreakdown: "{{regular}} ש׳ רגילות · {{shabbat}} ש׳ שבת",
        cardTitle: "שעות שבת",
        windowTimes: "{{city}} · {{from}} ← {{to}}",
        boundary: "{{day}} {{time}}",
        weekdays: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"],
        saturdayNight: "מוצ״ש",
        tickIn: "כניסת שבת",
        tickOut: "צאת שבת",
        regular: "רגילות",
        shabbatPremium: "שבת ×1.5",
        shabbatNoPremium: "שבת (ללא תוספת)",
        hoursValue: "{{hours}} ש׳",
        dailyTotalSplit: "{{regular}} ש׳ רגילות · {{shabbat}} ש׳ שבת — הסכום היומי לא מפוצל",
        timelineLabel: "משמרת {{start}}–{{end}}: {{regular}} ש׳ רגילות, {{shabbat}} ש׳ שבת",
        baseSalaryHours: "שכר בסיס · {{hours}} ש׳"
      },

      pay: {
        cardTitle: "פירוט שכר",
        overtimeAfter: "שעות נוספות אחרי {{hours}} ש׳ עבודה היום",
        nightShiftRule: "משמרת לילה: לפי החוק, כשלפחות שעתיים מהמשמרת הן בין 22:00 ל-06:00, יום העבודה הרגיל מתקצר ל-7 שעות.",
        nightShiftEffect: "לכן השעות הנוספות מתחילות כבר אחרי 7 שעות (במקום אחרי {{normalThreshold}}).",
        earlierToday: "כולל {{hours}} ש׳ ממשמרת קודמת היום באותה עבודה",
        regular: "רגילות",
        overtime: "שעות נוספות {{pct}}%",
        shabbat: "שבת {{pct}}%",
        shabbatNoPremium: "שבת (ללא תוספת)",
        shabbatOvertime: "שבת + נוספות {{pct}}%",
        tickOt: "תחילת שעות נוספות",
        part: "{{hours}} ש׳ {{label}}",
        dailyTotalInfo: "{{parts}} — הסכום היומי לא מפוצל",
        timelineLabel: "משמרת {{start}}–{{end}}: {{parts}}",
        dayUpdate: "זה מעדכן גם את המשמרת שלך {{start}}–{{end}}: {{delta}}",
        dayUpdateHoursOnly: "זה מעדכן גם את השעות הנוספות במשמרת {{start}}–{{end}} (השכר לא משתנה)",
        dayUpdateFailed: "נשמר, אבל לא הצלחנו לעדכן משמרת אחרת באותו יום. פתחו אותה ולחצו על שמור שינויים.",
        deleteDayUpdateFailed: "נמחק, אבל לא הצלחנו לעדכן משמרת אחרת באותו יום. פתחו אותה ולחצו על שמור שינויים."
      },

      jobFilter: {
        label: "סינון לפי עבודה",
        all: "הכל"
      },

      whatsNew: {
        title: "✨ חדש ב-Oras: שעות נוספות אוטומטיות",
        overtime: {
          icon: "⏱",
          title: "שעות נוספות מחושבות לבד",
          body: "אחרי יום העבודה הרגיל, השעתיים הראשונות מחושבות ב-125%, ומהשעה השלישית ב-150%. בשבת: 175% ו-200%. במשמרת לילה (לפחות שעתיים בין 22:00 ל-06:00), השעות הנוספות מתחילות כבר אחרי 7 שעות."
        },
        jobsIntro: "כדי שהחישוב יתאים לתלוש שלכם, היכנסו להגדרות ← העבודות שלי ובדקו בכל עבודה:",
        jobsChecklist: [
          "תעריף שעתי",
          "עיר (לזמני כניסת ויציאת שבת)",
          "האם המעסיק משלם 150% בשבת",
          "שבוע של 5 או 6 ימים, ואם אתם יודעים, איזה יום מקוצר",
          "הפרשה לפנסיה וטיפים בתלוש"
        ],
        multipleJobs: "עובדים ביותר ממקום אחד? הוסיפו כל עבודה בנפרד.",
        unchanged: "המשמרות הקיימות שלכם לא השתנו. השעות הנוספות יחושבו על משמרות חדשות, או כשתבחרו לחשב משמרת ישנה מחדש.",
        earlierTitle: "עדכונים קודמים",
        // The previous release, shown under "Earlier updates"
        items: [
          {
            icon: "🕯",
            title: "שעות שבת מחושבות אוטומטית",
            body: "המערכת יודעת עכשיו מתי שבת נכנסת ויוצאת לפי העיר שלך, ומחשבת 150% רק על השעות שבאמת נפלו בשבת. משמרת שמתחילה בשישי בצהריים ונגמרת בלילה מתחלקת אוטומטית לשעות רגילות ושעות שבת."
          },
          {
            icon: "💼",
            title: "כמה עבודות, כל אחת בצבע משלה",
            body: "עובדים ביותר ממקום אחד? אפשר להוסיף עבודות בהגדרות, לכל אחת תעריף, עיר וצבע, ולסנן משמרות ונתונים לפי עבודה."
          },
          {
            icon: "🧾",
            title: "חישוב נטו מעודכן ל-2026",
            body: "עדכנו את מדרגות המס החדשות, את שיעורי ביטוח לאומי ובריאות, והוספנו הפרשה לפנסיה. הנטו שתראו עכשיו קרוב יותר למה שמופיע בתלוש."
          },
          {
            icon: "👶",
            title: "נקודות זיכוי לילדים",
            body: "נקודות הזיכוי מחושבות עכשיו לפי שנת הלידה של כל ילד. אם יש לך ילדים, היכנסו להגדרות ואשרו את שנות הלידה."
          }
        ],
        reviewJobs: "לעדכון העבודות",
        later: "אחר כך",
        reopen: "מה חדש ב-Oras"
      },

      shiftEdit: {
        legacyNote: "המשמרת נשמרה בחישוב הקודם, ללא פיצול שעות שבת.",
        legacyNote150: "המשמרת נשמרה בחישוב הקודם: 150% על כל המשמרת.",
        unverifiedNote: "זמני השבת לא נטענו כשהמשמרת נשמרה, ולכן היא חושבה לפי שכר רגיל.",
        preOvertimeNote: "המשמרת נשמרה לפני חישוב השעות הנוספות.",
        recalculate: "חשב מחדש (שבת ושעות נוספות)",
        recheck: "בדוק שוב את זמני השבת",
        previewTitle: "תצוגה מקדימה של החישוב מחדש",
        before: "לפני",
        after: "אחרי",
        beforeHours: "{{hours}} ש׳",
        confirmRecalc: "אשר חישוב מחדש",
        previewHint: "שום דבר לא נשמר עד שלוחצים על שמור שינויים.",
        switchNotice: "המשמרת תחושב מחדש בחישוב החדש (שבת ושעות נוספות). שכר: {{from}} ← {{to}}",
        keepOld: "השאר את החישוב הקודם"
      },

      settings: {
        title: "הגדרות",
        subtitle: "מלא את הפרטים כדי לחשב את נקודות הזיכוי שלך",
        creditPoints: "נקודות זיכוי",
        monthlyTaxDiscount: "הנחת מס חודשית",
        gender: "מגדר",
        male: "גבר",
        female: "אישה",
        basePointsMale: "2.25 נקודות בסיס",
        basePointsFemale: "2.75 נקודות בסיס",
        children: "ילדים",
        childBirthYearPlaceholder: "שנת לידה",
        addChild: "+ הוסף",
        childBirthYear: "{{year}} · גיל {{age}}",
        childEstimated: "משוער",
        childN: "ילד/ה {{n}}",
        childYearInvalid: "שנת לידה לא תקינה",
        childrenHint: "נקודות הזיכוי מחושבות לפי גיל הילד בשנת המס",
        confirmChildrenTitle: "בדיקה חד-פעמית: שנות לידה של הילדים",
        confirmChildrenBody: "מעכשיו נשמרת שנת לידה במקום גיל, כדי שהנקודות יתעדכנו כל שנה. חישבנו אותה מהגיל שהזנת. תקנו אם צריך ואשרו.",
        confirmChildrenButton: "אישור שנות הלידה",
        parentColumn: "עמודה בטופס 101",
        parentColumn1: "1 · אם / הורה משמורן",
        parentColumn2: "2 · הורה אחר",
        parentColumnHint: "משפיע על הנקודות לגילאי 6–18. ברירת מחדל: 1 לנשים, 2 לגברים",
        genderRequired: "בחרו מגדר כדי שנחשב נקודות זיכוי. עד אז לא נספרות נקודות, והנטו המוצג נמוך מהאמיתי.",
        none: "ללא",
        serviceType: "שירות צבאי או לאומי",
        serviceNone: "ללא שירות",
        serviceMilitary: "שירות צבאי",
        serviceNational: "שירות לאומי / אזרחי",
        dischargeDate: "תאריך שחרור",
        dischargeDateHint: "נקודות זיכוי לחיילים משוחררים ניתנות למשך 36 חודשים (3 שנים) מהחודש שלאחר השחרור.",
        additionalDetails: "פרטים נוספים",
        academicDegree: "תואר אקדמי",
        academicHint: "+0.5 נקודת זיכוי",
        newImmigrant: "עולה חדש",
        newImmigrantHint: "עד +3 נקודות לפי שנת עלייה",
        immigrationYear: "שנת עלייה",
        defaultHourlyRate: "שכר ברירת מחדל לשעה",
        defaultHourlyRateHint: "יוכנס אוטומטית בכל משמרת חדשה",
        perHourSuffix: "לשעה",
        save: "שמור הגדרות",
        saved: "✓ נשמר!",
        errorSaveFailed: "שגיאה בשמירת ההגדרות, נסה שוב"
      },

      shiftCard: {
        shiftHours: "שעות משמרת",
        hr: "ש",
        income: "הכנסות",
        total: "סה״כ",
        end: "סיום",
        start: "התחלה",
        baseSalary: "שכר בסיס",
        tips: "טיפים",
        applied150: "שכר 150% הוחל",
        holiday: "שבת/חג",
        errorUpdateFailed: "שגיאה בעדכון המשמרת, נסה שוב",
        errorDeleteFailed: "שגיאה במחיקת המשמרת, נסה שוב",
        delete: "מחק משמרת",
        confirmDelete: "בטוח שברצונך למחוק את המשמרת הזו?",
        hourly: "לפי שעה",
        optional: "אופציונלי",
        hours: "שעות",
        edit: "ערוך",
        editTitle: "עריכת משמרת"
      },
      ShiftsPage: {
        netTitle: "נטו",
        grossTitle: "ברוטו",
        hours: "שעות",
        Shifts: "משמרות",
        completeProfileHint: "מלא פרופיל",
        emptyTitle: "אין משמרות עדיין",
        emptySubtitle: "הוסף משמרת עם כפתור ה-+",
        months: [
          "ינואר", "פברואר", "מרץ", "אפריל",
          "מאי", "יוני", "יולי", "אוגוסט",
          "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"
        ]
      },

      stats: {
        title: "סטטיסטיקה",
        headerSubtitle: "המשמרות וההכנסות שלך לאורך זמן",
        hoursTitle: "שעות עבודה",
        hoursSubtitle: "סה״כ שעות ב-6 החודשים האחרונים",
        hoursUnit: " ש",
        rateTitle: "שכר שעתי ממוצע",
        rateSubtitle: "ממוצע ₪ לשעה ב-6 החודשים האחרונים",
        noDataTitle: "אין עדיין נתונים",
        noDataSubtitle: "הוסף משמרות כדי לראות סטטיסטיקה",
        monthsShort: [
          "ינו", "פבר", "מרץ", "אפר",
          "מאי", "יונ", "יול", "אוג",
          "ספט", "אוק", "נוב", "דצמ"
        ]
      }
    }
  },

  en: {
    translation: {
      common: {
        save: "Save",
        total: "Total"
      },

      nav: {
        home: "Home",
        shifts: "Shifts",
        stats: "Stats",
        settings: "Settings",
        LogoutButton: "Logout"

      },

      shift: {
        addShift: "Add Shift",
        salary: "Salary",
        start: "Start",
        end: "End"
      },

      greeting: {
        morning: "Good morning",
        afternoon: "Good afternoon",
        evening: "Good evening"
      },

      dashboard: {
        completeProfileTitle: "Complete your profile",
        completeProfileSubtitle: "For accurate tax and net calculations",
        settingsButton: "Settings",

        grossTitle: "Gross Monthly",
        grossSubtitle: "Total earnings this month",

        netTitle: "Net Monthly",
        netSubtitle: "After deductions",
        netSubtitleApprox: "Estimate using {{year}} rates",

        creditsTitle: "Tax Credits",
        creditsSubtitle: "Monthly savings of ₪{{value}}",

        deductionsTitle: "Deductions",
        deductionsSubtitle: "Tax + insurance + pension",
        AverageTitle: "Hourly Average",
        AverageSubtitle: "Average hourly earnings",
        hoursTitle: "Hours Worked",
        hoursSubtitle: "Total hours this month",
        jobGrossSubtitle: "Earned this month at {{job}}",
        breakdownTitle: "By job",
        breakdownRow: "{{hours}} h · {{gross}}",
        noJob: "No job",
        netAllOnly: "Net and deductions show on “All” only, since they depend on your combined income",
        overtimeTitle: "Overtime",
        overtimeSubtitle: "This month, by rate",
        overtimeRow: "{{pct}}%"

      },

      auth: {
        welcomeBack: "Welcome to Oras 👋",
        createAccount: "Create a new account",
        loginSubtitle: "Sign in to your account",
        signupSubtitle: "Join and track your shifts",
        email: "Email",
        password: "Password",
        passwordPlaceholder: "At least 6 characters",
        firstName: "First name",
        lastName: "Last name",
        login: "Log in",
        signup: "Sign up",
        loading: "...",
        noAccount: "Don't have an account? Sign up",
        haveAccount: "Already have an account? Log in",
        errorFillFields: "Please fill in email and password",
        errorPasswordShort: "Password must be at least 6 characters",
        errorInvalidCredentials: "Incorrect email or password",
        errorFillNames: "Please fill in first and last name",
        errorSignup: "Signup error, please try again",
        successVerification: "Verification email sent! Check your inbox",

        forgotPassword: "Forgot password?",
        forgotTitle: "Reset password",
        forgotSubtitle: "Enter your email and we'll send you a reset link",
        sendResetLink: "Send reset link",
        backToLogin: "Back to login",
        errorFillEmail: "Please fill in your email",
        errorResetFailed: "Failed to send reset link, please try again",
        successResetSent: "Reset link sent! Check your inbox",

        resetTitle: "Choose a new password",
        resetSubtitle: "Set a new password for your account",
        newPassword: "New password",
        confirmPassword: "Confirm password",
        errorPasswordsMismatch: "Passwords do not match",
        successPasswordUpdated: "Password updated! Redirecting you...",
        updatePassword: "Update password"
      },

      shiftForm: {
        job: "Job",
        noJob: "No job",
        addJobHint: "Add your jobs (rate, city, Shabbat premium) in Settings",
        date: "Date",
        shiftHoursLabel: "Shift hours",
        start: "Start",
        end: "End",
        hoursWorked: "{{hours}} hours worked",
        salary: "Salary",
        hourly: "Hourly",
        dailyTotal: "Daily total",
        perHour: "/ hr",
        holidaySuffix: "Shabbat / Holiday",
        baseSalary: "Base salary",
        tip: "Tip",
        optional: "optional",
        tipsPlaceholder: "Total tips",
        totalIncome: "Total income",
        breakdown: "₪{{salary}} salary + ₪{{tips}} tips",
        saveShift: "Save Shift",
        saveChanges: "Save changes",
        saving: "Saving...",
        alertSameTimes: "Start and end times are the same",
        alertEnterTimes: "Please enter shift times",
        alertEnterHourlyRate: "Please enter hourly rate",
        alertEnterTotalSalary: "Please enter total salary",
        errorSaveFailed: "Failed to save shift, please try again"
      },

      jobs: {
        title: "My jobs",
        defaultName: "Main job",
        premiumUnset: "Shabbat premium: not set",
        notSet: "Not set",
        premiumUnsetHint: "Not set yet. We'll ask on your first Shabbat shift",
        hint: "Each job has its own rate, city (for Shabbat times) and Shabbat premium policy",
        empty: "You haven't added a job yet",
        add: "+ Add job",
        namePlaceholder: "Job / employer name",
        ratePlaceholder: "Hourly rate",
        city: "City (for Shabbat start and end times)",
        paysPremium: "Employer pays 150% on Shabbat",
        paysPremiumHint: "Default for shifts at this job",
        premiumOn: "Shabbat premium",
        premiumOff: "No Shabbat premium",
        edit: "Edit",
        archive: "Archive",
        restore: "Restore",
        archivedTag: "archived",
        showArchived: "Show archived ({{count}})",
        hideArchived: "Hide archived",
        save: "Save",
        cancel: "Cancel",
        done: "Done",
        errorNameRequired: "Please enter a job name",
        errorRate: "Invalid hourly rate",
        errorSaveFailed: "Couldn't save the job, please try again",
        pension: "Pension savings",
        pensionHint: "Your savings. {{pct}}% comes off your pay into your pension fund, and your employer adds more. You also pay a bit less tax because of it.",
        pensionPct: "% taken from your pay",
        pensionOffHint: "Off: nothing from this job goes to pension savings.",
        pensionOn: "pension {{pct}}%",
        pensionOff: "no pension",
        errorPensionPct: "Invalid pension % (0–20)",
        tipsInPayslip: "Tips are on the payslip",
        tipsInPayslipHint: "Off = cash tips outside the payslip: not taxed, added to net",
        overtimeEnabled: "Pay overtime",
        overtimeHint: "Hours over the work day: first 2 at 125%, then 150% (175% / 200% on Shabbat)",
        overtimeOff: "no overtime",
        weekPattern: "Work week",
        week5: "5 days",
        week6: "6 days",
        weekCustom: "Custom",
        week5Hint: "5-day week: overtime after 8:36 a day, and after 7:36 on the short day",
        week6Hint: "6-day week: overtime after 8 hours a day, and after 7 hours on Friday",
        weekCustomHint: "Overtime after the number of hours you set, every work day",
        overtimeRates: "First 2 overtime hours: 125%. From the 3rd overtime hour: 150%. On Shabbat: 175% and 200%.",
        shortDay: "Short day (7:36)",
        shortDayAssumption: "By law, one day a week is shorter (7:36). If you know which day it is at your job, choose it.",
        shortDayUnknown: "Not sure",
        shortDayUnknownHint: "Without a short day, overtime is counted after 8:36 every day. The difference is at most one hour a week.",
        shortDayHowToFind: "How to find out: check your payslip, or ask HR: on which day of the week does overtime start after 7:36?",
        customThreshold: "After how many hours a day does overtime start?",
        customThresholdHint: "For example: 8.5 = eight and a half hours",
        errorThreshold: "Enter a number of hours between 1 and 24",
        nightNote: "Night shift: by law, when at least 2 hours of the shift fall between 22:00 and 06:00, the regular work day is shortened to 7 hours. So overtime starts after 7 hours instead of your regular day length.",
        weekdayNames: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
      },

      // Payslip lines per job (src/components/PayslipLines). Plain words:
      // see src/i18n/glossary.md before changing.
      payslip: {
        title: "What else is on your payslip?",
        intro: "Besides your hours, your payslip has other lines that change how much money reaches your account. Add them here so our numbers match your payslip.",
        savesNow: "Changes here are saved right away.",
        empty: "Add what's on your payslip (travel, meals, insurance...) so we can show what really reaches your account.",
        groupAdded: "Added to your pay",
        groupSavings: "Your savings",
        groupTaken: "Taken from your pay",
        add: "+ Add a payslip line",
        active: "On",
        thisMonth: "This month: ₪{{amount}}",
        stoppedAfter: "Stopped after {{month}}",
        showStopped: "Show stopped lines ({{count}})",
        hideStopped: "Hide stopped lines",
        afterSaveHint: "After you save, you can add travel, meals, insurance and more here.",
        jobSaved: "Job saved ✓ Now you can add what else is on your payslip: travel, meals, insurance...",
        errorSave: "Couldn't save. Please try again.",
        edit: "Edit",
        treatment: {
          cash: "Goes into your account · tax is taken from it",
          card: "Not paid into your account (you get it on a card) · but tax is taken from it",
          gift: "Not paid into your account (you get it as a gift) · but tax is taken from it",
          nonCash: "Not paid into your account (not as money) · but tax is taken from it",
          noTax: "Goes into your account · no tax",
          deduction: "Comes off your pay",
          union: "Comes off your pay · {{pct}}% of it lowers your tax",
          savings: "Comes off your pay into your savings"
        },
        live: {
          added: "About ₪{{amount}} of it reaches your account",
          valueTax: "Because of it, about ₪{{amount}} tax is taken this month",
          unionSaved: "This month it lowers your tax by about ₪{{amount}}"
        },
        picker: {
          title: "What's on your payslip?",
          added: "Added to your pay",
          savings: "Your savings",
          taken: "Taken from your pay"
        },
        types: {
          travel: {
            name: "Travel",
            desc: "Your employer pays you back for getting to work, for each day you worked. It goes into your account, and tax is taken from it. By law your employer must pay back up to ₪22.60 a day (they can pay more)."
          },
          meals: {
            name: "Meals (Cibus, Ten Bis)",
            desc: "Meal card money doesn't go into your account, but the state counts it as income, so tax is taken for it.",
            note: "If you get it as money, not on a card, turn on \"Goes into my account\" below."
          },
          recuperation: {
            name: "Recuperation pay (havra'a)",
            desc: "Extra pay you get after a year at work. It goes into your account, and tax is taken from it. It's usually paid once a year. Some employers pay it monthly."
          },
          bonus: {
            name: "Bonus",
            desc: "Goes into your account, and tax is taken from it."
          },
          holiday_gift: {
            name: "Holiday gift",
            desc: "A gift or voucher for the holidays. It doesn't go into your account, but the state counts it as income, so tax is taken for it.",
            note: "Many employers pay this tax for you. If yours does, turn off both tax switches below."
          },
          other_addition: {
            name: "Something else added",
            desc: "Any other extra on your payslip. Usually it goes into your account, and tax is taken from it."
          },
          keren_hishtalmut: {
            name: "Savings fund (keren hishtalmut)",
            desc: "Your savings. 2.5% comes off your pay into the fund, and your employer adds more. The money stays yours."
          },
          disability_insurance: {
            name: "Disability insurance",
            desc: "Insurance that pays you if illness or injury stops you from working. If it comes off your pay, add the amount.",
            note: "It's often already part of your pension, or your employer pays for it. Add it only if it has its own line on your payslip."
          },
          health_insurance: {
            name: "Health insurance",
            desc: "Health insurance through work. If it comes off your pay, add the amount.",
            note: "If your employer pays for it, it can show on your payslip as income that's taxed. Then add it as \"Something else added\" and turn off \"Goes into my account\"."
          },
          life_insurance: {
            name: "Life insurance",
            desc: "If it comes off your pay, add the amount.",
            note: "You may get part of it back as a tax refund. We don't calculate it here. You can claim it after the year ends."
          },
          union_dues: {
            name: "Union fees",
            desc: "Comes off your pay. Half of it lowers your tax a little.",
            note: "For union members the tax saving can be a bit different, so this is an estimate."
          },
          loan_repayment: {
            name: "Loan repayment",
            desc: "Comes off your pay. Doesn't change your tax."
          },
          meals_deduction: {
            name: "Your share of meals",
            desc: "Your part of the meal cost. Comes off your pay."
          },
          other_deduction: {
            name: "Something else taken off",
            desc: "Any other amount that comes off your pay."
          }
        },
        form: {
          name: "Name (optional)",
          how: "How is it counted?",
          amountTypes: {
            per_workday: "For each day worked",
            monthly: "Same amount every month",
            percent_of_base: "% of your pay for hours (no extras)",
            per_hour: "For each hour",
            one_time: "Just once"
          },
          noExtrasInfo: "Without Shabbat pay, overtime and tips",
          oneTimeMonth: "Which month?",
          amount: "Amount",
          cap: "At most per month (optional)",
          capHint: "e.g. travel up to ₪400 a month",
          capLine: "At most per month: ₪{{amount}}",
          percentLine: "{{pct}}% of your pay for hours (no extras)",
          advanced: "How this affects tax (advanced)",
          isCash: "Goes into my account",
          isCashHint: "Off = you get it on a card or as a gift, not as money",
          taxable: "Income tax is taken from it",
          bl: "National Insurance and health tax are taken from it",
          deductiblePct: "How much of it lowers your tax (%)",
          source: "Where this comes from: {{site}}",
          reset: "Back to the usual setting",
          editNote: "The change starts this month. Earlier months stay the same.",
          errorAmount: "Enter an amount of 0 or more",
          errorPct: "Enter a percentage from 0 to 100"
        },
        remove: {
          title: "Remove \"{{name}}\"?",
          stop: "Stop from this month",
          stopSub: "Earlier months stay the same.",
          delete: "Delete, I added it by mistake",
          deleteSub: "It's removed from every month, so the amounts for earlier months will change too.",
          confirmDelete: "Delete \"{{name}}\" from every month? What reaches your account will change for every month from {{from}} until now.",
          addedThisMonth: "Remove \"{{name}}\"? You added it this month, so earlier months stay the same.",
          removeBtn: "Remove",
          deleteBtn: "Delete",
          cancel: "Cancel"
        },
        dashboard: {
          title: "Also on your payslip this month",
          notCash: "(not as money)",
          added: "Added ₪{{amount}}",
          taken: "Taken off ₪{{amount}}",
          ofSavings: ", of which ₪{{amount}} goes to your savings",
          subtitle: "Already counted in what reaches your account",
          jobNote: "Tax is worked out for all your jobs together. See what reaches your account on \"All\".",
          deductionsSubtitle: "Tax + insurance + pension + other payslip lines"
        },
        sites: {
          kolzchut: "Kol Zchut",
          btl: "National Insurance",
          gov: "gov.il"
        }
      },

      shabbat: {
        breakdownPremium: "{{regular}} h regular · {{shabbat}} h Shabbat ×1.5",
        breakdownNoPremium: "{{regular}} h regular · {{shabbat}} h Shabbat (no premium)",
        loading: "Loading Shabbat times...",
        loadFailed: "Couldn't load Shabbat times — tap to retry",
        loadFailedSub: "You can still save. The shift will be marked for re-checking and paid at the regular rate until then.",
        waitForTimes: "One moment, loading Shabbat times",
        askJobPremium: "Does this job pay a Shabbat premium (150%)?",
        askJobPremiumSub: "Your answer is saved for this job. You can change it in Settings.",
        yes: "Yes",
        no: "No",
        applyPremium: "Pay 150% for this shift's Shabbat hours",
        unverified: "Shabbat times not verified",
        savedBreakdown: "{{regular}}h regular · {{shabbat}}h Shabbat",
        cardTitle: "Shabbat hours",
        windowTimes: "{{city}} · {{from}} → {{to}}",
        boundary: "{{day}} {{time}}",
        weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        saturdayNight: "Sat",
        tickIn: "Shabbat starts",
        tickOut: "Shabbat ends",
        regular: "Regular",
        shabbatPremium: "Shabbat ×1.5",
        shabbatNoPremium: "Shabbat (no premium)",
        hoursValue: "{{hours}} h",
        dailyTotalSplit: "{{regular}} h regular · {{shabbat}} h Shabbat — daily total isn't split",
        timelineLabel: "Shift {{start}}–{{end}}: {{regular}} h regular, {{shabbat}} h Shabbat",
        baseSalaryHours: "Base salary · {{hours}} h"
      },

      pay: {
        cardTitle: "Pay breakdown",
        overtimeAfter: "Overtime after {{hours}} h of work today",
        nightShiftRule: "Night shift: by law, when at least 2 hours of the shift fall between 22:00 and 06:00, the regular work day is shortened to 7 hours.",
        nightShiftEffect: "So overtime starts after 7 hours (instead of after {{normalThreshold}}).",
        earlierToday: "Counts {{hours}} h from your earlier shift today at this job",
        regular: "Regular",
        overtime: "Overtime {{pct}}%",
        shabbat: "Shabbat {{pct}}%",
        shabbatNoPremium: "Shabbat (no premium)",
        shabbatOvertime: "Shabbat + overtime {{pct}}%",
        tickOt: "Overtime starts",
        part: "{{hours}} h {{label}}",
        dailyTotalInfo: "{{parts}} — daily total isn't split",
        timelineLabel: "Shift {{start}}–{{end}}: {{parts}}",
        dayUpdate: "This also updates your {{start}}–{{end}} shift: {{delta}}",
        dayUpdateHoursOnly: "This also updates the overtime hours of your {{start}}–{{end}} shift (pay unchanged)",
        dayUpdateFailed: "Saved, but your other shift on this day couldn't be updated. Open it and tap Save changes.",
        deleteDayUpdateFailed: "Deleted, but your other shift on this day couldn't be updated. Open it and tap Save changes."
      },

      jobFilter: {
        label: "Filter by job",
        all: "All"
      },

      whatsNew: {
        title: "✨ New in Oras: automatic overtime",
        overtime: {
          icon: "⏱",
          title: "Overtime, calculated for you",
          body: "After your regular work day, the first 2 hours are paid at 125%, and from the 3rd hour at 150%. On Shabbat: 175% and 200%. On a night shift (at least 2 hours between 22:00 and 06:00), overtime starts after just 7 hours."
        },
        jobsIntro: "To match your payslip, go to Settings → My jobs and check for each job:",
        jobsChecklist: [
          "Hourly rate",
          "City (for Shabbat start and end times)",
          "Whether your employer pays 150% on Shabbat",
          "A 5- or 6-day week and, if you know it, which day is the short day",
          "Pension contribution and tips on the payslip"
        ],
        multipleJobs: "Work in more than one place? Add each job separately.",
        unchanged: "Your existing shifts haven't changed. Overtime is calculated for new shifts, or when you choose to recalculate an old shift.",
        earlierTitle: "Earlier updates",
        // The previous release, shown under "Earlier updates"
        items: [
          {
            icon: "🕯",
            title: "Shabbat hours, calculated automatically",
            body: "The app now knows when Shabbat starts and ends in your city, and pays 150% only for the hours that actually fell on Shabbat. A shift that starts Friday afternoon and ends at night is split automatically into regular hours and Shabbat hours."
          },
          {
            icon: "💼",
            title: "Several jobs, each with its own color",
            body: "Work in more than one place? Add your jobs in Settings, each with its own rate, city and color, and filter your shifts and stats by job."
          },
          {
            icon: "🧾",
            title: "Net pay updated for 2026",
            body: "We added the new tax brackets and the updated National Insurance and health tax rates, plus pension contributions. The net you see now is closer to what's on your payslip."
          },
          {
            icon: "👶",
            title: "Tax credit points for children",
            body: "Credit points are now calculated from each child's birth year. If you have children, go to Settings and confirm their birth years."
          }
        ],
        reviewJobs: "Review my jobs",
        later: "Later",
        reopen: "What's new in Oras"
      },

      shiftEdit: {
        legacyNote: "Saved with the previous calculation, without splitting Shabbat hours.",
        legacyNote150: "Saved with the previous calculation: 150% on the whole shift.",
        unverifiedNote: "Shabbat times didn't load when this shift was saved, so it was paid at the regular rate.",
        preOvertimeNote: "Saved before overtime was calculated.",
        recalculate: "Recalculate (Shabbat and overtime)",
        recheck: "Re-check Shabbat times",
        previewTitle: "Recalculation preview",
        before: "Before",
        after: "After",
        beforeHours: "{{hours}} h",
        confirmRecalc: "Confirm recalculation",
        previewHint: "Nothing is saved until you tap Save changes.",
        switchNotice: "This shift will be recalculated with the new calculation (Shabbat and overtime). Pay: {{from}} → {{to}}",
        keepOld: "Keep the previous calculation"
      },

      settings: {
        title: "Settings",
        subtitle: "Fill in the details to calculate your tax credit points",
        creditPoints: "Tax credit points",
        monthlyTaxDiscount: "Monthly tax discount",
        gender: "Gender",
        male: "Male",
        female: "Female",
        basePointsMale: "2.25 base points",
        basePointsFemale: "2.75 base points",
        children: "Children",
        childBirthYearPlaceholder: "Birth year",
        addChild: "+ Add",
        childBirthYear: "{{year}} · age {{age}}",
        childEstimated: "estimated",
        childN: "Child {{n}}",
        childYearInvalid: "Invalid birth year",
        childrenHint: "Credit points follow the child's age in the tax year",
        confirmChildrenTitle: "One-time check: children's birth years",
        confirmChildrenBody: "We now store birth years instead of ages, so points update every year. We worked them out from the ages you entered. Fix any that are off, then confirm.",
        confirmChildrenButton: "Confirm birth years",
        parentColumn: "Form 101 column",
        parentColumn1: "1 · Mother / custodial parent",
        parentColumn2: "2 · Other parent",
        parentColumnHint: "Changes the points for ages 6–18. Default: 1 for women, 2 for men",
        genderRequired: "Choose a gender so we can count credit points. Until then no points are counted, so the net shown is lower than it should be.",
        none: "None",
        serviceType: "Military or National Service",
        serviceNone: "No service",
        serviceMilitary: "Military service",
        serviceNational: "National / Civil service",
        dischargeDate: "Discharge date",
        dischargeDateHint: "Tax credit points for discharged soldiers are granted for 36 months (3 years) starting from the month after discharge.",
        additionalDetails: "Additional details",
        academicDegree: "Academic degree",
        academicHint: "+0.5 tax credit point",
        newImmigrant: "New immigrant",
        newImmigrantHint: "Up to +3 points based on immigration year",
        immigrationYear: "Immigration year",
        defaultHourlyRate: "Default hourly rate",
        defaultHourlyRateHint: "Will be auto-filled in every new shift",
        perHourSuffix: "per hour",
        save: "Save settings",
        saved: "✓ Saved!",
        errorSaveFailed: "Failed to save settings, please try again"
      },

      shiftCard: {
        shiftHours: "Shift hours",
        hours: "hrs",
        income: "Income",
        total: "Total",
        errorUpdateFailed: "Failed to update shift, please try again",
        errorDeleteFailed: "Failed to delete shift, please try again",
        start: "Start",
        end: "End",
        baseSalary: "Base salary",
        tips: "Tips",
        applied150: "150% applied",
        holiday: "Holiday / Shabbat",
        delete: "Delete shift",
        confirmDelete: "Are you sure you want to delete this shift?",
        hourly: "hourly",
        optional: "optional",
        edit: "edit",
        editTitle: "Edit Shift"

        },
      ShiftsPage: {
        netTitle: "Net Monthly",
        grossTitle: "Gross Monthly",
        hours: "Hours",
        Shifts: "Shifts",
        completeProfileHint: "Complete profile",
        emptyTitle: "No shifts yet",
        emptySubtitle: "Add a shift using the + button",
        months: [
          "January", "February", "March", "April",
          "May", "June", "July", "August",
          "September", "October", "November", "December"
        ]
      },

      stats: {
        title: "Statistics",
        headerSubtitle: "Your work and earnings, over time",
        hoursTitle: "Hours Worked",
        hoursSubtitle: "Total hours over the last 6 months",
        hoursUnit: " hrs",
        rateTitle: "Average Hourly Rate",
        rateSubtitle: "Average ₪/hr over the last 6 months",
        noDataTitle: "No data yet",
        noDataSubtitle: "Add shifts to see your statistics",
        monthsShort: [
          "Jan", "Feb", "Mar", "Apr",
          "May", "Jun", "Jul", "Aug",
          "Sep", "Oct", "Nov", "Dec"
        ]
      }
    }
  }
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('lang') || 'he',
    fallbackLng: 'he',
    interpolation: {
      escapeValue: false
    }
  })

const applyDocumentDirection = (lng: string) => {
  document.documentElement.lang = lng
  document.documentElement.dir = lng === 'he' ? 'rtl' : 'ltr'
}

applyDocumentDirection(i18n.language)
i18n.on('languageChanged', applyDocumentDirection)

export default i18n
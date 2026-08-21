/* ============================================================
   محتوى أقسام Industries — مسحوب من Google Drive / مجلد "MY VID"
   ============================================================
   كل قسم = مصفوفة فيديوهات، كل فيديو = [العنوان, Drive File ID]

   لإضافة فيديو جديد: ضيّفه للمجلد على الدرايف، وبعدها ضيّف سطر هنا
   بنفس الصيغة (تاخذ الـID من رابط الملف):
   https://drive.google.com/file/d/<ID>/view

   ⚠️ لازم مجلد "MY VID" يكون مشارك: Anyone with the link → Viewer
      وإلا الزوّار ما راح يشوفون شي.
   ============================================================ */

/* فيديو الشوريل المميّز (مجلد showreel بالدرايف) */
const SHOWREEL_ID = "11GB7VUeOtY8oubwcorZjvzG_SUN0tB7Z";

const DRIVE_FOLDERS = {
  "Doctors":           "12lniBJCPPWiXzzPD1ULuivQ3iUepw5Xx",
  "Restaurants":       "1fy9DyGFL1rsAwoH0OCKR7fRsr5uLfBLz",
  "Construction":      "1cmFlMN9MeydJBLPnCBaneExHfYMAh4fR",
  "Pharma & Products": "1uZw7k_Yty8f8veRDGYx2XBBdqDzpT04T",
  "Personal":          "1oEHSCGdWgW4t8CeD5IoCwkcB5V6EXjNI"
};

const DRIVE_MEDIA = {

  /* ---- دكاتره (7) — محذوف بطلب المالك: "2-2 DAV" (16Y8XgsM5ub7_OT9wk4XavzuqcaL0iZui) ---- */
  "Doctors": [
    ["قف",                    "1tDSC5SIdhhb1CYPgvvVEbhEirYWRfNem"],
    ["IMG_9145",              "1Crn8aq5S5VJrej0bImx4K3hf_GFBjgdD"],
    ["FIN 2-3",               "1TgIv_OpX4qZrnBv-IByyullZah3QWqva"],
    ["2",                     "1uxY0pTANbrYny_3maZzRTDtkdQOrCCRY"],
    ["2-1",                   "1zgfJNphoKrYPadnC7qK-fWAMvQiTB2Q_"],
    ["1-3",                   "1Pgew9DcOIR6EXiIHbOfopNN7QAG_EjjX"],
    ["حيد سمير — fin dav",    "16L63g3-H6kYTcl1LgoeeUJd6u4nSXSkz"]
  ],

  /* ---- مطاعم (30) ---- */
  "Restaurants": [
    ["حبيب بيروت 15-2",       "1Pb3NkK3yahn4xu2OM28OQSNuzABPvW9S"],
    ["حبيب بيروت 15-1",       "1eCijRqbLjmXv549U0HxqQmwkUfHJAxgG"],
    ["عيد الأضحى — Azzora",   "1arFWUZVphCZl6ySrhf9khS5S_5Ox6lbf"],
    ["Azzoro 1-9",            "1DTEL6L2I2QqLLeXIoJZPArRr7Ch81RqM"],
    ["Tabarzal 14-2",         "1sqT0333xPF7lPl1NQgEjPjmZwaz0Kc6e"],
    ["Tabarzal 14-1",         "1qBwDphzHj4D7QJf3n4s0fN2xQhqLq4cr"],
    ["Azzoro 2-9",            "194Z2TrCqdvbV7Qi3DB-bqAgQ3YJjQHbK"],
    ["Azzoro 12-3",           "1Wm-VJTSXUh6d7O14AylFeG3wq1y16zTB"],
    ["Azzoro 12-4",           "1kOv-ZyB22MUXqSB5OymhOkt5PoGeohG0"],
    ["Azzoro 12-1",           "10aIE3Qt-azkLK6bPoWNeUHhk0H_HKjgM"],
    ["Azzoro 12-2",           "1huQ9I8j7M4h-gmub2ECWkNME6noYQf0c"],
    ["حبيب بيروت — أمسية",    "1OZENQ8V7YK_W5OKMFwXDNt2lA0tx4R9r"],
    ["Azzoro — سوشي",         "1l2UqpfJxE3V2fOHb6Jp71zd1_2cIIt1T"],
    ["Tabarzal 8-2",          "1-C3WArcJZS9EiViHPwSMSZc77ifrQ5Ul"],
    ["Tabarzal 8-1",          "1Uh_LZ1p-LTZ6QV8JTv5mbhcT_XKqOHpb"],
    ["حبيب بيروت 3-7",        "1HdpsFRx07vzvbhT76GXe34jLNFWkHnlV"],
    ["حبيب بيروت 2-7",        "18Ii_tkK3mID0MKx0SL7fLBwqIoYjxPe-"],
    ["Azzoro 1-7",            "1III0tszZlmrsRJ7tZQuEw4OyXlmTYDmm"],
    ["تبرزل 6-2",             "116N3CLsR1jAbqPXsNzwHhowKQvdkTO5r"],
    ["تبرزل 6-3",             "1jiCjijMZ0JFBzR4AL7CxnWCadfu1XE9t"],
    ["تبرزل 6-1",             "1CSOT3M0YgZGspSKGq7alA1hqozqjIHuy"],
    ["ازورو",                 "1buH3j6OnqHC9o8kT97Jn89NBwJFrZwKE"],
    ["Tabarzal 2",            "1MjNKfflIXZhOCXsGOmedcJ2iG2D2RdyE"],
    ["حبيب بيروت 1",          "1aggqnfC9e_ipUmFhcFiB70cxR3asAQ-E"],
    ["Azzurro 3-2",           "194zOJiSQNZ9l86IzDCbaG5o8Ue4N6YFp"],
    ["حبيب بيروت 2",          "1_0LVfMiJ0RkKWEx_oYmDAEGXTZW923UN"],
    ["Tabarzal 1",            "1WOYn4EGtF5J6hYDdMdERYImCatBY8yUN"],
    ["Azzurro 2",             "1uq_8jl-5HyklamOcG6QidlOq93YSXJQ6"],
    ["Azzurro 3",             "1TKi0HWgxTq3ILT3FGLYT0qyr54SjmbZh"],
    ["Azzurro 1",             "1-2HpVeoye4Tv-6hLqh5lKgwl9u4e8zp3"]
  ],

  /* ---- بناء (19) ---- */
  "Construction": [
    ["فنش 480",               "1NpybhmtVJH3Yw2TxhfXFDXyl-4W-nNWk"],
    ["بناء بيتونة 480",       "1zftg_yIf4aGB382V3bAtMyuliVe6QMDu"],
    ["سطح 478",               "1gob4lx5j3Yl2vDMJhDEu8rRTP5pLdLzS"],
    ["حدل 481",               "1W6dVL7gzkZVrFZmt9ZsGN5MkNVLKMLLm"],
    ["تسليم هيكل 479",        "1dglk7OtLNnzFYJGenBzdvms5c5Jat_SH"],
    ["بورسلين 477",           "1t_Mon34xAT2a5yLuvUTYJLgyO73KH6CK"],
    ["B-roll 480",            "1uJdNsbIPRHDubGQhBa74oTaEMirzb6ly"],
    ["بناء ط3 — 478",         "1bDTWzqJXuBgFL8w8-aPnvkleZ9EK1gNA"],
    ["بناء 2",                "1hh9X1hBnYT0G6I8v8qrs4HQcWuU4HUpA"],
    ["بناء",                  "10heZ-Nrl2CtgedE-TPW92uR3NeHR2MGQ"],
    ["شرح بيت الغزالية",      "1LvIXzpqwXpib42YSu2KrwARgXfIrPsUV"],
    ["بواري وتسليح موقع 479", "15FzLKDAU0UgzQf1_f0e0AWCvWv0O5QCh"],
    ["كهرباء وتسليح",         "1-B8rO9p0JbcqqM5riUltRSMih9sApFIu"],
    ["طابوك",                 "1M2kfO8eUFJexHR2iBSS16tZrIcn-tRUm"],
    ["بواري",                 "1KTco4TBfP1eLg0U140GkzS4RviE7iGqv"],
    ["IMG_8434",              "1rMN9HnXSdma8P3UkZ0t0IlQNVpHaQf1M"],
    ["IMG_9266",              "13LBkPBjPMQCbRawXlM-O_vbYNh2NIJlk"],
    ["IMG_9859",              "1Hpg6frkE-ELvHpi3DS5r62tVR18xdlDV"],
    ["IMG_8700",              "1W9IiD1x98zoKcERaXtWZgr-yiXg_sDzP"]
  ],

  /* ---- صيدليات (47) ---- */
  "Pharma & Products": [
    ["Dr. Noor 17-1",                "1ztC9osjzhIvt6zS8Mg1PZ59lzZW84Wuf"],
    ["Dr. Noor 17-2",                "1EH0D57Shngdcm1hdKVXt83X-UQDp1UyV"],
    ["كليوباترا — فلوريكا",          "1akIbcybx9L3Crl9ePTT11nnTpuh8V_nv"],
    ["سما الملكية — Vichy",          "1_tBPATr6Qs9x4FJW6By-AjI3V4LRsIj6"],
    ["سما الملكية — La Roche",       "1V5MgTcVFGXXUesEo6y_3YTUqkroEm9RF"],
    ["Dr. Noor — عمار صباح",         "1LrlOHcef5n3xvxH6HyuzOMpeQrPqppEd"],
    ["Dr. Noor — سما الحارثية",      "1U_zz5N0pra7ow4p3Sl4tKSPixlkXhP9I"],
    ["ص نبض العدل",                  "1_HfWHs57pv72OkaqgRPXqJG-p8mkezNd"],
    ["العنقاء المركزية — أكرينال 1", "1AJuOsebeUb_GIhBkJv5ff08sAFBTpmuD"],
    ["العنقاء المركزية — Sensilis",  "1HZaQt5P3_vHfeNAI-A3FfSDh8Kg11NUL"],
    ["العنقاء المركزية — أكرينال 2", "1Of_fZMWZsbiPXracR0lR2w2rM0OWY-cL"],
    ["روتينيا ستور — Rilastil",      "1anTAUtNJL_RfzeohTMlo323SouGyIKaf"],
    ["ص النوايا — فولتن 2",          "1BYfKk-wMemii54kFLxeO1ufj4SOmMRkc"],
    ["ص سيين — Isis",                "1gCh287rcXjkv6yRg5FIAaW9pASGT3pZt"],
    ["ص النوايا — فولتن 1",          "1MN5dLG9-Ab_H07JI1MgMC8LinSQx4vwX"],
    ["روزلين — Vichy",               "1ljMUJzZ4Pa60OHPH6oXMYWe7wbhjwcL7"],
    ["ص سيين — فولتن 2",             "1GulZEQaxJ3VEQOEOwFRvcvEZhiYtvxRa"],
    ["ص سيين — فولتن 1",             "1Xch3pPjfg9CNZDO0KOlakVophLz-ka35"],
    ["د. نور — روزلين 14",           "17Flhbkb56qsThJMKCbdhiEvsu6TBMj11"],
    ["د. نور — أحلام الوكيل 13",     "1elGL3_1ginBLevtlQjfFfd2VfuMCfLLv"],
    ["ص التعاون — د. نور",           "1xHRmL1E0zHRdjXolUduGFc_GnR51tw-l"],
    ["سما الملكية — فولتن 3",        "1bN7sosCVu4II0yQS4b0-V-r6ewfaoudf"],
    ["سما الملكية — فولتن 2",        "16fGjrBeMWuTwPWfOX3dzPRVKNm8tIoPB"],
    ["سما الملكية — فولتن 1",        "1Rkom-1CdcfvUKesf2qHj5aKehPOJVw9I"],
    ["أحلام الوكيل — Camlaud 2",     "1nkha5NSz2Lill_qa0tLAgvfkUIbyhqio"],
    ["ص فارما — Mustela",            "1KMxzrv-G0qyDIJoNCBOWTBlDg52sKSxU"],
    ["أحلام الوكيل — Camlaud 1",     "19ZP8hXjJEivu326tbRNV6iU0xVYo3UTT"],
    ["قمة زين بغداد — Ecrenal",      "1CwBgZd5bzk-QBGE9IIUsxsShAuCXONmT"],
    ["قمة زين بغداد — Sensilis",     "18wxK0Axmyu3YK6pREFdkYe2j7STh-aId"],
    ["Dr. Noor 11",                  "1ERP2BdiliSIcCK6Xfux3CuYDR3Y1sU6q"],
    ["ستور الأميرات 2",              "1plXTJMYMl4fc6k7T2n7x8Ae29LPF11Og"],
    ["كنتابريا — زنوبيا 2",          "17NhDAXCZzEyF3at3Pio4TsR98GTRcZpR"],
    ["Dr. Noor 9",                   "1Lsicy-KwOovRcO5VdjYcH-L8Ak-kVvln"],
    ["ص شمس الداوودي",               "14R9Em9wRWtkVG_fdVPZpkLNfy7fCdR1E"],
    ["ص سيين — فلوريكا",             "1uaxwsvZUEtEecayC4qOYaWK9ydOp6J24"],
    ["كنتابريا — زنوبيا 1",          "1dSsUMKqMr8mYVvXQhnjcrmHRDzqEwUx_"],
    ["ص سليم القلب 2",               "1J_YzxdtiVMtr-9-y4MCxuPCZSbe41Bff"],
    ["ص سليم القلب",                 "1hU2JQe_EgQKZu1eygvG273UcWTJ_6zFN"],
    ["Mustela — التعاون",            "12jiRL-oxyfO6yUH1qK9SVhYIOTrlEgTl"],
    ["سرقة فولتن",                   "1YkXCqS1LslQnz8Qd_y6nUAhU7DZuoNRs"],
    ["ص التعاون — SVR",              "19awfmboVcJdibe54703DTyFdqPgtXeEQ"],
    ["1-1 دav",                      "1sxdszvFuNBGK4x_0VBBfO2o2uRywgxnt"],
    ["الدواء الشامل — Rilastil 2",   "1RBnS83oR86cl1I9kWtJ80t7pukEV-njW"],
    ["D.Skin — فولتن 2",             "1eVADspPpa5upml27kQE5GMxkjSvfCoR0"],
    ["الدواء الشامل — Rilastil",     "1Pmrvmnm84wfaMjZ2TNK1XpIL9pgcqqBA"],
    ["فلوريكا صيدلية — Wave",        "1Z9kC00XhSd8LOr2RpCS-iEeojEdTEivy"],
    ["فن الدواء — Noreva 1",         "10GQNyz0piDnBmPkAQnLR8fQLqInYibBL"]
  ],

  /* ---- اعمال شخصية (15) ----
     آخر 6 هي نفسها أعمال قسم Featured Work (نسخ بالدرايف) — مضافة بطلب المالك.
     ملف time.mp4 موجود مرّتين بالمجلد بنفس المحتوى؛ مضاف مرّة وحدة فقط. */
  "Personal": [
    ["G.O.A.T — BTS",        "1bTPFwzjqa_Jse133LKAVPWTV4kiyYNuy"],
    ["3 Days",               "1B-m14PmLNdoYrs_YgVF2S7AuKLHXNT0t"],
    ["صُنع في دقيقة",         "1aXoZglRhS0YIaoYhMfKdjQ8PXzZ2OrX9"],
    ["يا للشقاء",            "1uyQjOqGTFrWQKzrDOiC3g70lowSuoYPo"],
    ["Nooor Platform — Latest","15IowUS3LiAQZm3YfgVr9j2LWNUrjU2fZ"],
    ["سينمائي — جبال",        "1-piaVbBXiu_jQuCxvR9BFEuPJljNKjfb"],
    ["هدوء — بغداد",          "1HaCx7vg5-skU6Dii3dOUQUepsMe6dhnD"],
    ["الراشدية",             "181U779lXDyDL1tBO_65S6RfmUYRAQdh6"],
    ["Nooor Platform — Client","16MtB8XfSvEjVWParJzOpcxt99QrzOb6h"],
    ["الواقع",                "1PmnzUY29kfAF9pH-OuQKEf8EKfmPtcz7"],
    ["بغداد",                 "11-NgteONhh6Z9iJWTkeWGzRblLBQ2Feh"],
    ["استقبال المنتخب العراقي","12VxzJ_UrP9wO6NIWa_IFWJyILgqMnK_F"],
    ["رحلة شمال العراق",      "1MDoJj074pFgKKrxI5AV_XA1huUcv5S-d"],
    ["غيوم بغداد",            "1B8DEFS3XXz__LC6Siv2u2YY6QO2qzBPT"],
    ["TIME",                  "1zWjgkwP-I5zENnopM9VKjINLnL4XoIgU"]
  ]
};

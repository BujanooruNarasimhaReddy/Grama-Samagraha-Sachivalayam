// Comprehensive Indian Administrative Location Hierarchy
// State -> District -> Mandal / Taluk -> Village / Gram Panchayat
// Default: Andhra Pradesh -> Nandyal -> Uyyalawada Mandal (all 20 official revenue villages)

export const UYYALAWADA_VILLAGES_DB_MAP = {
  'Uyyalawada': 1,
  'Allur': 2,
  'Bodemmanur': 3,
  'Govindapalle': 4,
  'Harivaram': 5,
  'Injedu': 6,
  'Kakarawada': 7,
  'Kondupalle': 8,
  'Mayalur': 9,
  'Narsepalle': 10,
  'Padigepad': 11,
  'Pedda Emmanur': 12,
  'R. Papampalle': 13,
  'Reddivari Jambuladinne': 14,
  'Rupanagudi': 15,
  'S. Kothapalle': 16,
  'Sarvaipalle': 17,
  'Suddamalla': 18,
  'Thudumuladinne': 19,
  'Vengampalle': 20
};

export const LOCATION_HIERARCHY = {
  'Andhra Pradesh': {
    'Nandyal': {
      'Uyyalawada Mandal': [
        'Uyyalawada',
        'Allur',
        'Bodemmanur',
        'Govindapalle',
        'Harivaram',
        'Injedu',
        'Kakarawada',
        'Kondupalle',
        'Mayalur',
        'Narsepalle',
        'Padigepad',
        'Pedda Emmanur',
        'R. Papampalle',
        'Reddivari Jambuladinne',
        'Rupanagudi',
        'S. Kothapalle',
        'Sarvaipalle',
        'Suddamalla',
        'Thudumuladinne',
        'Vengampalle'
      ],
      'Nandyal Rural Mandal': ['Ayyalur', 'Bheemavaram', 'Chabolu', 'Kanala', 'Kothapalle', 'Moolasagaram', 'Pusulur', 'Rythunagaram'],
      'Allagadda Mandal': ['Allagadda', 'Ahobilam', 'Bachepalle', 'Chintakunta', 'G. Jambuladinne', 'Owk', 'Padakandla', 'Yadavada'],
      'Koilkuntla Mandal': ['Koilkuntla', 'Bheemunipad', 'Gulladurthi', 'Joladarasi', 'Kampamalla', 'Revannur', 'Saudaradinne'],
      'Banaganapalle Mandal': ['Banaganapalle', 'Bhanumukkala', 'Cheruvupalle', 'Illuru Kothapeta', 'Nandavaram', 'Palukur', 'Yagantipalle'],
      'Atmakur Mandal': ['Atmakur', 'Bairluty', 'Indireswaram', 'Karivena', 'Krishnapuram', 'Nallakalva', 'Vadla Ramapuram'],
      'Nandikotkur Mandal': ['Nandikotkur', 'Brahmanakotkur', 'Damagatla', 'Konidyala', 'Malyala', 'Satanikota', 'Vaddemanu'],
      'Dhone Mandal': ['Dhone', 'Chanugondla', 'Devarabanda', 'Gummakonda', 'Kamalapuram', 'Kothaburuju', 'Ungaranigundla'],
      'Bethamcherla Mandal': ['Bethamcherla', 'Bugganipalle', 'Emboy', 'Gorrekal', 'K. Kothapalle', 'Rangapuram', 'Sankalapuram'],
      'Sirvel Mandal': ['Sirvel', 'Boyalakuntla', 'Erraguntla', 'Govindapalle', 'Gummadapuram', 'Mothukal', 'Yerraguntla'],
      'Panyam Mandal': ['Panyam', 'Alamur', 'Balapanur', 'Gonegandla', 'Kowlur', 'Nerawada', 'Thammarajupalle'],
      'Mahanandi Mandal': ['Mahanandi', 'Bukkapuram', 'Gajulapalle', 'Gopavaram', 'Nandipalle', 'Thimmapuram'],
      'Sanjamala Mandal': ['Sanjamala', 'Alvakonda', 'Bondaladinne', 'Giddalur', 'Kanala', 'Mudigedu', 'Perusomula'],
      'Chagalamarri Mandal': ['Chagalamarri', 'Chakravarthulapalle', 'D. Vanipenta', 'Goddumarri', 'Maddur', 'Mutyalapadu'],
      'Dornipadu Mandal': ['Dornipadu', 'Burrareddipalle', 'Chakarajuvemula', 'Kondapuram', 'Ramachandrapuram', 'W. Govindinne'],
      'Gospadu Mandal': ['Gospadu', 'Deebaguntla', 'Jillella', 'M. Chintakunta', 'Nehru Nagar', 'Yallur'],
      'Kolimigundla Mandal': ['Kolimigundla', 'Belum', 'Chintalayapalle', 'Itikyala', 'Nandipadu', 'Petnikota', 'Thummalapenta'],
      'Owk Mandal': ['Owk', 'Chennampalle', 'Gundla Singavaram', 'Mettupalle', 'Ramapuram', 'Sunkesula'],
      'Srisailam Mandal': ['Srisailam', 'Hatakeswaram', 'Sikhara Gramam', 'Sunnipenta']
    },
    'Kurnool': {
      'Kurnool Rural Mandal': ['Dinnedevarapadu', 'E. Thandrapadu', 'Gargeyapuram', 'Gondiparla', 'Nidzur', 'Panchalingala', 'Ulchala'],
      'Adoni Mandal': ['Adoni', 'Ballekallu', 'Chinna Harivanam', 'Dhanapuram', 'Isvi', 'Mandagiri', 'Pedda Harivanam'],
      'Yemmiganur Mandal': ['Yemmiganur', 'Banavasi', 'Daivamdinne', 'Gudekal', 'Kadimetla', 'Kandukur', 'Soganur'],
      'Kodumur Mandal': ['Kodumur', 'Amadaguntla', 'Gorantla', 'Laddagiri', 'Mudumalagurthi', 'Pyalakurthi']
    },
    'Guntur': {
      'Guntur Rural Mandal': ['Ankireddypalem', 'Chowdavaram', 'Etukuru', 'Jonnalagadda', 'Nallapadu', 'Pedapalakaluru', 'Vengalayapalem'],
      'Mangalagiri Mandal': ['Atmakur', 'Chinakakani', 'Kaza', 'Navuluru', 'Nidamarru', 'Nowluru'],
      'Tenali Mandal': ['Angalakuduru', 'Burripalem', 'Chinaravuru', 'Katevaram', 'Kolakaluru', 'Pedaravuru']
    },
    'Anantapur': {
      'Anantapur Rural Mandal': ['A. Narayanapuram', 'Alamuru', 'Chiyyedu', 'Kandukuru', 'Kodimi', 'Kuderu', 'Raptadu'],
      'Tadipatri Mandal': ['Tadipatri', 'Aluru', 'Chukkaluru', 'Juturu', 'Sajjaladinne', 'Vanganuru']
    },
    'YSR Kadapa': {
      'Proddatur Mandal': ['Bollavaram', 'Chinnasettipalle', 'Gopavaram', 'Kalluru', 'Modameedipalle', 'Rameswaram'],
      'Jammalamadugu Mandal': ['Danavulapadu', 'Devagudi', 'Gandikota', 'Gudemcheruvu', 'Moragudi', 'Peddadandlur']
    },
    'Tirupati': {
      'Chandragiri Mandal': ['Agarala', 'Bhakarapeta', 'Dornakambala', 'Ithepalle', 'Mungilipattu', 'Narasingapuram'],
      'Srikalahasti Mandal': ['Ammachervu', 'Chintalapalem', 'Maddiledu', 'Rachagunneri', 'Thondamanadu']
    },
    'Visakhapatnam': {
      'Bheemunipatnam Mandal': ['Annavaram', 'Chippada', 'Kapuluppada', 'Nidigattu', 'Tagarapuvalasa'],
      'Pendurthi Mandal': ['Chintagatla', 'Jutada', 'Pinagadi', 'Saritha', 'Vepagunta']
    },
    'NTR (Vijayawada)': {
      'Vijayawada Rural Mandal': ['Enikepadu', 'Gollapudi', 'Nunna', 'Pathapadu', 'Payakapuram', 'Ramavarappadu'],
      'Mylavaram Mandal': ['Chandragudem', 'Ganapavaram', 'Mylavaram', 'Pulluru', 'Velvadam']
    }
  },
  'Telangana': {
    'Hyderabad': {
      'Shaikpet Mandal': ['Banjara Hills', 'Hakimpet', 'Jubilee Hills', 'Shaikpet'],
      'Secunderabad Mandal': ['Alwal', 'Bowenpally', 'Karkhana', 'Malkajgiri']
    },
    'Rangareddy': {
      'Ibrahimpatnam Mandal': ['Adibatla', 'Bongulur', 'Ibrahimpatnam', 'Kongara Kalan', 'Mangalpalle'],
      'Shadnagar Mandal': ['Chatanpalle', 'Elikatta', 'Farooqnagar', 'Kothur', 'Nandigama']
    },
    'Warangal': {
      'Narsampet Mandal': ['Bhanjipet', 'Dwarakapet', 'Madannapet', 'Narsampet', 'Sarvapur'],
      'Wardhannapet Mandal': ['Dammannapet', 'Inavolu', 'Nandanam', 'Wardhannapet']
    },
    'Mahabubnagar': {
      'Jadcherla Mandal': ['Badepalle', 'Gollapalle', 'Jadcherla', 'Kaverammapeta', 'Polepalle'],
      'Alampur Mandal': ['Alampur', 'Bheemavaram', 'Gondimalla', 'Kanchupadu', 'Undavelli']
    }
  },
  'Karnataka': {
    'Bengaluru Rural': {
      'Devanahalli Taluk': ['Avathi', 'Bidaluru', 'Channarayapatna', 'Devanahalli', 'Kundana', 'Vijayapura'],
      'Doddaballapura Taluk': ['Arudi', 'Doddabelavangala', 'Heggadihalli', 'Madhure', 'Sasalu']
    },
    'Mysuru': {
      'Nanjangud Taluk': ['Biligere', 'Chikkayyana Chatra', 'Devanuru', 'Hullahalli', 'Kalale', 'Sutturu'],
      'Hunsur Taluk': ['Bilikere', 'Gavadagere', 'Hanagodu', 'Hunsur', 'Rathnapuri']
    },
    'Ballari': {
      'Ballari Taluk': ['Chaganuru', 'Kolagallu', 'Kudithini', 'Moka', 'Rupangudi', 'Sirivara']
    }
  },
  'Tamil Nadu': {
    'Coimbatore': {
      'Pollachi Taluk': ['Achipatti', 'Anaimalai', 'Kinathukadavu', 'Negamam', 'Zamin Uthukuli'],
      'Mettupalayam Taluk': ['Chikkadasampalayam', 'Karamadai', 'Odanthurai', 'Sirumugai']
    },
    'Madurai': {
      'Melur Taluk': ['Keelavalavu', 'Kottampatti', 'Melur', 'Thiruvadavur', 'Vellalur'],
      'Usilampatti Taluk': ['Chellampatti', 'Karumathur', 'Sedapatti', 'Usilampatti']
    },
    'Thanjavur': {
      'Kumbakonam Taluk': ['Darasuram', 'Nachiyarkoil', 'Papanasam', 'Swamimalai', 'Thiruvidaimarudur']
    }
  },
  'Kerala': {
    'Thiruvananthapuram': {
      'Neyyattinkara Taluk': ['Athiyannoor', 'Balaramapuram', 'Kanjiramkulam', 'Parassala', 'Vellarada'],
      'Nedumangad Taluk': ['Anad', 'Aryanad', 'Karakulam', 'Vamanapuram', 'Vithura']
    },
    'Ernakulam': {
      'Aluva Taluk': ['Chengamanad', 'Choornikkara', 'Edathala', 'Kanjoor', 'Nedumbassery'],
      'Muvattupuzha Taluk': ['Arakuzha', 'Avoli', 'Marady', 'Paipra', 'Valakom']
    },
    'Palakkad': {
      'Chittur Taluk': ['Elavanchery', 'Kollengode', 'Kozhinjampara', 'Nallepilly', 'Pattanchery']
    }
  },
  'Maharashtra': {
    'Pune': {
      'Baramati Taluk': ['Jalochi', 'Malegaon', 'Nira Wagaj', 'Pandare', 'Supe'],
      'Haveli Taluk': ['Khed Shivapur', 'Loni Kalbhor', 'Manjari', 'Uruli Kanchan', 'Wagholi']
    },
    'Nagpur': {
      'Ramtek Taluk': ['Deolapar', 'Kandri', 'Mansar', 'Nagardhan', 'Ramtek']
    }
  },
  'Gujarat': {
    'Ahmedabad': {
      'Sanand Taluk': ['Bol', 'Chharodi', 'Godhavi', 'Kundal', 'Virochannagar']
    },
    'Surat': {
      'Bardoli Taluk': ['Baben', 'Kadod', 'Madhi', 'Sarbhon', 'Varad']
    }
  },
  'West Bengal': {
    'Howrah': {
      'Uluberia Block': ['Bagnan', 'Chengail', 'Fuleswar', 'Kulgachia', 'Uluberia']
    }
  },
  'Odisha': {
    'Khordha': {
      'Jatni Block': ['Benapanjari', 'Chhanaghar', 'Harirajpur', 'Jatni', 'Taraboi']
    }
  },
  'Punjab': {
    'Ludhiana': {
      'Jagraon Tehsil': ['Galib Kalan', 'Hathur', 'Kothe Khajuran', 'Sidhwan Bet', 'Swaddi']
    }
  }
};

export function getStates() {
  return Object.keys(LOCATION_HIERARCHY);
}

export function getDistricts(state) {
  return Object.keys(LOCATION_HIERARCHY[state] || {});
}

export function getMandals(state, district) {
  return Object.keys(LOCATION_HIERARCHY[state]?.[district] || {});
}

export function getVillages(state, district, mandal) {
  return LOCATION_HIERARCHY[state]?.[district]?.[mandal] || [];
}

export function resolveVillageDbId(villageName) {
  return UYYALAWADA_VILLAGES_DB_MAP[villageName] || 1;
}

export function findLocationByDbId(villageId) {
  const idNum = Number(villageId);
  for (const [name, id] of Object.entries(UYYALAWADA_VILLAGES_DB_MAP)) {
    if (id === idNum) {
      return {
        state: 'Andhra Pradesh',
        district: 'Nandyal',
        mandal: 'Uyyalawada Mandal',
        village: name,
        villageId: id
      };
    }
  }
  return {
    state: 'Andhra Pradesh',
    district: 'Nandyal',
    mandal: 'Uyyalawada Mandal',
    village: 'Uyyalawada',
    villageId: 1
  };
}

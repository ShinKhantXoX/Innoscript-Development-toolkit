import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MyanmarPanel, type MyanmarSheetData } from './MyanmarPanel';
import { MyanmarNRCPanel } from './MyanmarNRCPanel';
import { NRC_DATA } from './myanmar-nrc-data';
import { GoogleSheetsPanel } from './GoogleSheetsPanel';
import { CurrenciesPanel }  from './CurrenciesPanel';
import { TimeZonesPanel }   from './TimeZonesPanel';
import { LanguagesPanel }   from './LanguagesPanel';
import { AirportsPanel }    from './AirportsPanel';
import { HolidaysPanel }    from './HolidaysPanel';
import { CURRENCIES }   from './currencies-data';
import { TIMEZONES }    from './timezones-data';
import { LANGUAGES }    from './languages-data';
import { AIRPORTS }     from './airports-data';
import { HOLIDAYS_2025 } from './holidays-data';

// ─── Types ───────────────────────────────────────────────────────────────────
interface Country {
  name: string;
  code: string;      // ISO 3166-1 alpha-2
  dialCode: string;  // Phone prefix
  region: string;
  capital: string;
}

// ─── Helper ──────────────────────────────────────────────────────────────────
function getFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode === 'XK') return '🏳';
  try {
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map((char) => 0x1f1e6 - 65 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  } catch {
    return '🏳';
  }
}

// ─── Google Sheets live-fetch (no hardcoded data, no localStorage) ────────────
const SHEET_ID = '1qcZPSfjRZriTwZDBaLlIWg8CshBsAxfc';

async function fetchCountriesFromSheet(): Promise<Country[]> {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} — ensure the sheet is shared as "Anyone with the link can view".`);
  const text = await res.text();
  const m = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*?)\);?\s*$/);
  if (!m) throw new Error('Unexpected response from Google Sheets �� sheet may not be public.');
  const payload = JSON.parse(m[1]);
  const cols: any[] = payload.table?.cols ?? [];
  const rawRows: any[] = payload.table?.rows ?? [];

  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const colIdx: Record<string, number> = {};
  cols.forEach((c: any, i: number) => { const k = norm(c.label || c.id || ''); if (k) colIdx[k] = i; });

  const pick = (cells: any[], ...keys: string[]): string => {
    for (const k of keys) {
      const i = colIdx[k];
      if (i !== undefined && cells[i]) { const v = cells[i].v ?? cells[i].f; if (v != null && String(v).trim()) return String(v).trim(); }
    }
    const fb: Record<string, number> = { name: 0, code: 1, dialcode: 2, region: 3, capital: 4 };
    const fi = fb[keys[0]]; if (fi !== undefined && cells[fi]) { const v = cells[fi].v ?? cells[fi].f; if (v != null) return String(v).trim(); }
    return '';
  };

  return rawRows
    .filter((r: any) => r.c?.some((c: any) => c?.v))
    .map((r: any) => {
      const c: any[] = r.c ?? [];
      return { name: pick(c,'name','country','countryname','nation','fullname'), code: pick(c,'code','isocode','iso','alpha2','countrycode'), dialCode: pick(c,'dialcode','phonecode','callingcode','phone','dial','prefix'), region: pick(c,'region','continent','area','subregion'), capital: pick(c,'capital','capitalcity','capitalname') } as Country;
    })
    .filter((c: Country) => c.name.trim() !== '');
}

const _COUNTRIES_PLACEHOLDER: Country[] = [
  // Africa
  { name: 'Algeria',                    code: 'DZ', dialCode: '+213', region: 'Africa',   capital: 'Algiers'        },
  { name: 'Angola',                     code: 'AO', dialCode: '+244', region: 'Africa',   capital: 'Luanda'         },
  { name: 'Benin',                      code: 'BJ', dialCode: '+229', region: 'Africa',   capital: 'Porto-Novo'     },
  { name: 'Botswana',                   code: 'BW', dialCode: '+267', region: 'Africa',   capital: 'Gaborone'       },
  { name: 'Burkina Faso',               code: 'BF', dialCode: '+226', region: 'Africa',   capital: 'Ouagadougou'    },
  { name: 'Burundi',                    code: 'BI', dialCode: '+257', region: 'Africa',   capital: 'Gitega'         },
  { name: 'Cameroon',                   code: 'CM', dialCode: '+237', region: 'Africa',   capital: 'Yaoundé'        },
  { name: 'Cape Verde',                 code: 'CV', dialCode: '+238', region: 'Africa',   capital: 'Praia'          },
  { name: 'Central African Republic',   code: 'CF', dialCode: '+236', region: 'Africa',   capital: 'Bangui'         },
  { name: 'Chad',                       code: 'TD', dialCode: '+235', region: 'Africa',   capital: "N'Djamena"      },
  { name: 'Comoros',                    code: 'KM', dialCode: '+269', region: 'Africa',   capital: 'Moroni'         },
  { name: 'Congo',                      code: 'CG', dialCode: '+242', region: 'Africa',   capital: 'Brazzaville'    },
  { name: 'DR Congo',                   code: 'CD', dialCode: '+243', region: 'Africa',   capital: 'Kinshasa'       },
  { name: 'Djibouti',                   code: 'DJ', dialCode: '+253', region: 'Africa',   capital: 'Djibouti'       },
  { name: 'Egypt',                      code: 'EG', dialCode: '+20',  region: 'Africa',   capital: 'Cairo'          },
  { name: 'Equatorial Guinea',          code: 'GQ', dialCode: '+240', region: 'Africa',   capital: 'Malabo'         },
  { name: 'Eritrea',                    code: 'ER', dialCode: '+291', region: 'Africa',   capital: 'Asmara'         },
  { name: 'Eswatini',                   code: 'SZ', dialCode: '+268', region: 'Africa',   capital: 'Mbabane'        },
  { name: 'Ethiopia',                   code: 'ET', dialCode: '+251', region: 'Africa',   capital: 'Addis Ababa'    },
  { name: 'Gabon',                      code: 'GA', dialCode: '+241', region: 'Africa',   capital: 'Libreville'     },
  { name: 'Gambia',                     code: 'GM', dialCode: '+220', region: 'Africa',   capital: 'Banjul'         },
  { name: 'Ghana',                      code: 'GH', dialCode: '+233', region: 'Africa',   capital: 'Accra'          },
  { name: 'Guinea',                     code: 'GN', dialCode: '+224', region: 'Africa',   capital: 'Conakry'        },
  { name: 'Guinea-Bissau',              code: 'GW', dialCode: '+245', region: 'Africa',   capital: 'Bissau'         },
  { name: 'Ivory Coast',                code: 'CI', dialCode: '+225', region: 'Africa',   capital: 'Yamoussoukro'   },
  { name: 'Kenya',                      code: 'KE', dialCode: '+254', region: 'Africa',   capital: 'Nairobi'        },
  { name: 'Lesotho',                    code: 'LS', dialCode: '+266', region: 'Africa',   capital: 'Maseru'         },
  { name: 'Liberia',                    code: 'LR', dialCode: '+231', region: 'Africa',   capital: 'Monrovia'       },
  { name: 'Libya',                      code: 'LY', dialCode: '+218', region: 'Africa',   capital: 'Tripoli'        },
  { name: 'Madagascar',                 code: 'MG', dialCode: '+261', region: 'Africa',   capital: 'Antananarivo'   },
  { name: 'Malawi',                     code: 'MW', dialCode: '+265', region: 'Africa',   capital: 'Lilongwe'       },
  { name: 'Mali',                       code: 'ML', dialCode: '+223', region: 'Africa',   capital: 'Bamako'         },
  { name: 'Mauritania',                 code: 'MR', dialCode: '+222', region: 'Africa',   capital: 'Nouakchott'     },
  { name: 'Mauritius',                  code: 'MU', dialCode: '+230', region: 'Africa',   capital: 'Port Louis'     },
  { name: 'Morocco',                    code: 'MA', dialCode: '+212', region: 'Africa',   capital: 'Rabat'          },
  { name: 'Mozambique',                 code: 'MZ', dialCode: '+258', region: 'Africa',   capital: 'Maputo'         },
  { name: 'Namibia',                    code: 'NA', dialCode: '+264', region: 'Africa',   capital: 'Windhoek'       },
  { name: 'Niger',                      code: 'NE', dialCode: '+227', region: 'Africa',   capital: 'Niamey'         },
  { name: 'Nigeria',                    code: 'NG', dialCode: '+234', region: 'Africa',   capital: 'Abuja'          },
  { name: 'Rwanda',                     code: 'RW', dialCode: '+250', region: 'Africa',   capital: 'Kigali'         },
  { name: 'São Tomé & Príncipe',        code: 'ST', dialCode: '+239', region: 'Africa',   capital: 'São Tomé'       },
  { name: 'Senegal',                    code: 'SN', dialCode: '+221', region: 'Africa',   capital: 'Dakar'          },
  { name: 'Seychelles',                 code: 'SC', dialCode: '+248', region: 'Africa',   capital: 'Victoria'       },
  { name: 'Sierra Leone',               code: 'SL', dialCode: '+232', region: 'Africa',   capital: 'Freetown'       },
  { name: 'Somalia',                    code: 'SO', dialCode: '+252', region: 'Africa',   capital: 'Mogadishu'      },
  { name: 'South Africa',               code: 'ZA', dialCode: '+27',  region: 'Africa',   capital: 'Pretoria'       },
  { name: 'South Sudan',                code: 'SS', dialCode: '+211', region: 'Africa',   capital: 'Juba'           },
  { name: 'Sudan',                      code: 'SD', dialCode: '+249', region: 'Africa',   capital: 'Khartoum'       },
  { name: 'Tanzania',                   code: 'TZ', dialCode: '+255', region: 'Africa',   capital: 'Dodoma'         },
  { name: 'Togo',                       code: 'TG', dialCode: '+228', region: 'Africa',   capital: 'Lomé'           },
  { name: 'Tunisia',                    code: 'TN', dialCode: '+216', region: 'Africa',   capital: 'Tunis'          },
  { name: 'Uganda',                     code: 'UG', dialCode: '+256', region: 'Africa',   capital: 'Kampala'        },
  { name: 'Zambia',                     code: 'ZM', dialCode: '+260', region: 'Africa',   capital: 'Lusaka'         },
  { name: 'Zimbabwe',                   code: 'ZW', dialCode: '+263', region: 'Africa',   capital: 'Harare'         },

  // Americas
  { name: 'Antigua & Barbuda',          code: 'AG', dialCode: '+1-268', region: 'Americas', capital: "Saint John's"  },
  { name: 'Argentina',                  code: 'AR', dialCode: '+54',    region: 'Americas', capital: 'Buenos Aires'  },
  { name: 'Bahamas',                    code: 'BS', dialCode: '+1-242', region: 'Americas', capital: 'Nassau'        },
  { name: 'Barbados',                   code: 'BB', dialCode: '+1-246', region: 'Americas', capital: 'Bridgetown'    },
  { name: 'Belize',                     code: 'BZ', dialCode: '+501',   region: 'Americas', capital: 'Belmopan'      },
  { name: 'Bolivia',                    code: 'BO', dialCode: '+591',   region: 'Americas', capital: 'Sucre'         },
  { name: 'Brazil',                     code: 'BR', dialCode: '+55',    region: 'Americas', capital: 'Brasília'      },
  { name: 'Canada',                     code: 'CA', dialCode: '+1',     region: 'Americas', capital: 'Ottawa'        },
  { name: 'Chile',                      code: 'CL', dialCode: '+56',    region: 'Americas', capital: 'Santiago'      },
  { name: 'Colombia',                   code: 'CO', dialCode: '+57',    region: 'Americas', capital: 'Bogotá'        },
  { name: 'Costa Rica',                 code: 'CR', dialCode: '+506',   region: 'Americas', capital: 'San José'      },
  { name: 'Cuba',                       code: 'CU', dialCode: '+53',    region: 'Americas', capital: 'Havana'        },
  { name: 'Dominica',                   code: 'DM', dialCode: '+1-767', region: 'Americas', capital: 'Roseau'        },
  { name: 'Dominican Republic',         code: 'DO', dialCode: '+1-809', region: 'Americas', capital: 'Santo Domingo' },
  { name: 'Ecuador',                    code: 'EC', dialCode: '+593',   region: 'Americas', capital: 'Quito'         },
  { name: 'El Salvador',                code: 'SV', dialCode: '+503',   region: 'Americas', capital: 'San Salvador'  },
  { name: 'Grenada',                    code: 'GD', dialCode: '+1-473', region: 'Americas', capital: "Saint George's"},
  { name: 'Guatemala',                  code: 'GT', dialCode: '+502',   region: 'Americas', capital: 'Guatemala City'},
  { name: 'Guyana',                     code: 'GY', dialCode: '+592',   region: 'Americas', capital: 'Georgetown'    },
  { name: 'Haiti',                      code: 'HT', dialCode: '+509',   region: 'Americas', capital: 'Port-au-Prince'},
  { name: 'Honduras',                   code: 'HN', dialCode: '+504',   region: 'Americas', capital: 'Tegucigalpa'   },
  { name: 'Jamaica',                    code: 'JM', dialCode: '+1-876', region: 'Americas', capital: 'Kingston'      },
  { name: 'Mexico',                     code: 'MX', dialCode: '+52',    region: 'Americas', capital: 'Mexico City'   },
  { name: 'Nicaragua',                  code: 'NI', dialCode: '+505',   region: 'Americas', capital: 'Managua'       },
  { name: 'Panama',                     code: 'PA', dialCode: '+507',   region: 'Americas', capital: 'Panama City'   },
  { name: 'Paraguay',                   code: 'PY', dialCode: '+595',   region: 'Americas', capital: 'Asunción'      },
  { name: 'Peru',                       code: 'PE', dialCode: '+51',    region: 'Americas', capital: 'Lima'          },
  { name: 'Saint Kitts & Nevis',        code: 'KN', dialCode: '+1-869', region: 'Americas', capital: 'Basseterre'    },
  { name: 'Saint Lucia',                code: 'LC', dialCode: '+1-758', region: 'Americas', capital: 'Castries'      },
  { name: 'Saint Vincent & Grenadines', code: 'VC', dialCode: '+1-784', region: 'Americas', capital: 'Kingstown'     },
  { name: 'Suriname',                   code: 'SR', dialCode: '+597',   region: 'Americas', capital: 'Paramaribo'    },
  { name: 'Trinidad & Tobago',          code: 'TT', dialCode: '+1-868', region: 'Americas', capital: 'Port of Spain' },
  { name: 'United States',              code: 'US', dialCode: '+1',     region: 'Americas', capital: 'Washington D.C.'},
  { name: 'Uruguay',                    code: 'UY', dialCode: '+598',   region: 'Americas', capital: 'Montevideo'    },
  { name: 'Venezuela',                  code: 'VE', dialCode: '+58',    region: 'Americas', capital: 'Caracas'       },

  // Asia
  { name: 'Afghanistan',                code: 'AF', dialCode: '+93',  region: 'Asia', capital: 'Kabul'         },
  { name: 'Armenia',                    code: 'AM', dialCode: '+374', region: 'Asia', capital: 'Yerevan'        },
  { name: 'Azerbaijan',                 code: 'AZ', dialCode: '+994', region: 'Asia', capital: 'Baku'           },
  { name: 'Bahrain',                    code: 'BH', dialCode: '+973', region: 'Asia', capital: 'Manama'         },
  { name: 'Bangladesh',                 code: 'BD', dialCode: '+880', region: 'Asia', capital: 'Dhaka'          },
  { name: 'Bhutan',                     code: 'BT', dialCode: '+975', region: 'Asia', capital: 'Thimphu'        },
  { name: 'Brunei',                     code: 'BN', dialCode: '+673', region: 'Asia', capital: 'Bandar Seri Begawan' },
  { name: 'Cambodia',                   code: 'KH', dialCode: '+855', region: 'Asia', capital: 'Phnom Penh'     },
  { name: 'China',                      code: 'CN', dialCode: '+86',  region: 'Asia', capital: 'Beijing'        },
  { name: 'Cyprus',                     code: 'CY', dialCode: '+357', region: 'Asia', capital: 'Nicosia'        },
  { name: 'Georgia',                    code: 'GE', dialCode: '+995', region: 'Asia', capital: 'Tbilisi'        },
  { name: 'India',                      code: 'IN', dialCode: '+91',  region: 'Asia', capital: 'New Delhi'      },
  { name: 'Indonesia',                  code: 'ID', dialCode: '+62',  region: 'Asia', capital: 'Jakarta'        },
  { name: 'Iran',                       code: 'IR', dialCode: '+98',  region: 'Asia', capital: 'Tehran'         },
  { name: 'Iraq',                       code: 'IQ', dialCode: '+964', region: 'Asia', capital: 'Baghdad'        },
  { name: 'Israel',                     code: 'IL', dialCode: '+972', region: 'Asia', capital: 'Jerusalem'      },
  { name: 'Japan',                      code: 'JP', dialCode: '+81',  region: 'Asia', capital: 'Tokyo'          },
  { name: 'Jordan',                     code: 'JO', dialCode: '+962', region: 'Asia', capital: 'Amman'          },
  { name: 'Kazakhstan',                 code: 'KZ', dialCode: '+7',   region: 'Asia', capital: 'Astana'         },
  { name: 'Kuwait',                     code: 'KW', dialCode: '+965', region: 'Asia', capital: 'Kuwait City'    },
  { name: 'Kyrgyzstan',                 code: 'KG', dialCode: '+996', region: 'Asia', capital: 'Bishkek'        },
  { name: 'Laos',                       code: 'LA', dialCode: '+856', region: 'Asia', capital: 'Vientiane'      },
  { name: 'Lebanon',                    code: 'LB', dialCode: '+961', region: 'Asia', capital: 'Beirut'         },
  { name: 'Malaysia',                   code: 'MY', dialCode: '+60',  region: 'Asia', capital: 'Kuala Lumpur'   },
  { name: 'Maldives',                   code: 'MV', dialCode: '+960', region: 'Asia', capital: 'Malé'           },
  { name: 'Mongolia',                   code: 'MN', dialCode: '+976', region: 'Asia', capital: 'Ulaanbaatar'    },
  { name: 'Myanmar',                    code: 'MM', dialCode: '+95',  region: 'Asia', capital: 'Naypyidaw'      },
  { name: 'Nepal',                      code: 'NP', dialCode: '+977', region: 'Asia', capital: 'Kathmandu'      },
  { name: 'North Korea',                code: 'KP', dialCode: '+850', region: 'Asia', capital: 'Pyongyang'      },
  { name: 'Oman',                       code: 'OM', dialCode: '+968', region: 'Asia', capital: 'Muscat'         },
  { name: 'Pakistan',                   code: 'PK', dialCode: '+92',  region: 'Asia', capital: 'Islamabad'      },
  { name: 'Palestine',                  code: 'PS', dialCode: '+970', region: 'Asia', capital: 'Ramallah'       },
  { name: 'Philippines',                code: 'PH', dialCode: '+63',  region: 'Asia', capital: 'Manila'         },
  { name: 'Qatar',                      code: 'QA', dialCode: '+974', region: 'Asia', capital: 'Doha'           },
  { name: 'Saudi Arabia',               code: 'SA', dialCode: '+966', region: 'Asia', capital: 'Riyadh'         },
  { name: 'Singapore',                  code: 'SG', dialCode: '+65',  region: 'Asia', capital: 'Singapore'      },
  { name: 'South Korea',                code: 'KR', dialCode: '+82',  region: 'Asia', capital: 'Seoul'          },
  { name: 'Sri Lanka',                  code: 'LK', dialCode: '+94',  region: 'Asia', capital: 'Sri Jayawardenepura Kotte' },
  { name: 'Syria',                      code: 'SY', dialCode: '+963', region: 'Asia', capital: 'Damascus'       },
  { name: 'Taiwan',                     code: 'TW', dialCode: '+886', region: 'Asia', capital: 'Taipei'         },
  { name: 'Tajikistan',                 code: 'TJ', dialCode: '+992', region: 'Asia', capital: 'Dushanbe'       },
  { name: 'Thailand',                   code: 'TH', dialCode: '+66',  region: 'Asia', capital: 'Bangkok'        },
  { name: 'Timor-Leste',                code: 'TL', dialCode: '+670', region: 'Asia', capital: 'Dili'           },
  { name: 'Turkmenistan',               code: 'TM', dialCode: '+993', region: 'Asia', capital: 'Ashgabat'       },
  { name: 'UAE',                        code: 'AE', dialCode: '+971', region: 'Asia', capital: 'Abu Dhabi'      },
  { name: 'Uzbekistan',                 code: 'UZ', dialCode: '+998', region: 'Asia', capital: 'Tashkent'       },
  { name: 'Vietnam',                    code: 'VN', dialCode: '+84',  region: 'Asia', capital: 'Hanoi'          },
  { name: 'Yemen',                      code: 'YE', dialCode: '+967', region: 'Asia', capital: "Sana'a"         },

  // Europe
  { name: 'Albania',                    code: 'AL', dialCode: '+355', region: 'Europe', capital: 'Tirana'       },
  { name: 'Andorra',                    code: 'AD', dialCode: '+376', region: 'Europe', capital: 'Andorra la Vella' },
  { name: 'Austria',                    code: 'AT', dialCode: '+43',  region: 'Europe', capital: 'Vienna'       },
  { name: 'Belarus',                    code: 'BY', dialCode: '+375', region: 'Europe', capital: 'Minsk'        },
  { name: 'Belgium',                    code: 'BE', dialCode: '+32',  region: 'Europe', capital: 'Brussels'     },
  { name: 'Bosnia & Herzegovina',       code: 'BA', dialCode: '+387', region: 'Europe', capital: 'Sarajevo'     },
  { name: 'Bulgaria',                   code: 'BG', dialCode: '+359', region: 'Europe', capital: 'Sofia'        },
  { name: 'Croatia',                    code: 'HR', dialCode: '+385', region: 'Europe', capital: 'Zagreb'       },
  { name: 'Czech Republic',             code: 'CZ', dialCode: '+420', region: 'Europe', capital: 'Prague'       },
  { name: 'Denmark',                    code: 'DK', dialCode: '+45',  region: 'Europe', capital: 'Copenhagen'   },
  { name: 'Estonia',                    code: 'EE', dialCode: '+372', region: 'Europe', capital: 'Tallinn'      },
  { name: 'Finland',                    code: 'FI', dialCode: '+358', region: 'Europe', capital: 'Helsinki'     },
  { name: 'France',                     code: 'FR', dialCode: '+33',  region: 'Europe', capital: 'Paris'        },
  { name: 'Germany',                    code: 'DE', dialCode: '+49',  region: 'Europe', capital: 'Berlin'       },
  { name: 'Greece',                     code: 'GR', dialCode: '+30',  region: 'Europe', capital: 'Athens'       },
  { name: 'Hungary',                    code: 'HU', dialCode: '+36',  region: 'Europe', capital: 'Budapest'     },
  { name: 'Iceland',                    code: 'IS', dialCode: '+354', region: 'Europe', capital: 'Reykjavik'    },
  { name: 'Ireland',                    code: 'IE', dialCode: '+353', region: 'Europe', capital: 'Dublin'       },
  { name: 'Italy',                      code: 'IT', dialCode: '+39',  region: 'Europe', capital: 'Rome'         },
  { name: 'Kosovo',                     code: 'XK', dialCode: '+383', region: 'Europe', capital: 'Pristina'     },
  { name: 'Latvia',                     code: 'LV', dialCode: '+371', region: 'Europe', capital: 'Riga'         },
  { name: 'Liechtenstein',              code: 'LI', dialCode: '+423', region: 'Europe', capital: 'Vaduz'        },
  { name: 'Lithuania',                  code: 'LT', dialCode: '+370', region: 'Europe', capital: 'Vilnius'      },
  { name: 'Luxembourg',                 code: 'LU', dialCode: '+352', region: 'Europe', capital: 'Luxembourg'   },
  { name: 'Malta',                      code: 'MT', dialCode: '+356', region: 'Europe', capital: 'Valletta'     },
  { name: 'Moldova',                    code: 'MD', dialCode: '+373', region: 'Europe', capital: 'Chișinău'     },
  { name: 'Monaco',                     code: 'MC', dialCode: '+377', region: 'Europe', capital: 'Monaco'       },
  { name: 'Montenegro',                 code: 'ME', dialCode: '+382', region: 'Europe', capital: 'Podgorica'    },
  { name: 'Netherlands',                code: 'NL', dialCode: '+31',  region: 'Europe', capital: 'Amsterdam'    },
  { name: 'North Macedonia',            code: 'MK', dialCode: '+389', region: 'Europe', capital: 'Skopje'       },
  { name: 'Norway',                     code: 'NO', dialCode: '+47',  region: 'Europe', capital: 'Oslo'         },
  { name: 'Poland',                     code: 'PL', dialCode: '+48',  region: 'Europe', capital: 'Warsaw'       },
  { name: 'Portugal',                   code: 'PT', dialCode: '+351', region: 'Europe', capital: 'Lisbon'       },
  { name: 'Romania',                    code: 'RO', dialCode: '+40',  region: 'Europe', capital: 'Bucharest'    },
  { name: 'Russia',                     code: 'RU', dialCode: '+7',   region: 'Europe', capital: 'Moscow'       },
  { name: 'San Marino',                 code: 'SM', dialCode: '+378', region: 'Europe', capital: 'San Marino'   },
  { name: 'Serbia',                     code: 'RS', dialCode: '+381', region: 'Europe', capital: 'Belgrade'     },
  { name: 'Slovakia',                   code: 'SK', dialCode: '+421', region: 'Europe', capital: 'Bratislava'   },
  { name: 'Slovenia',                   code: 'SI', dialCode: '+386', region: 'Europe', capital: 'Ljubljana'    },
  { name: 'Spain',                      code: 'ES', dialCode: '+34',  region: 'Europe', capital: 'Madrid'       },
  { name: 'Sweden',                     code: 'SE', dialCode: '+46',  region: 'Europe', capital: 'Stockholm'    },
  { name: 'Switzerland',                code: 'CH', dialCode: '+41',  region: 'Europe', capital: 'Bern'         },
  { name: 'Turkey',                     code: 'TR', dialCode: '+90',  region: 'Europe', capital: 'Ankara'       },
  { name: 'Ukraine',                    code: 'UA', dialCode: '+380', region: 'Europe', capital: 'Kyiv'         },
  { name: 'United Kingdom',             code: 'GB', dialCode: '+44',  region: 'Europe', capital: 'London'       },
  { name: 'Vatican City',               code: 'VA', dialCode: '+379', region: 'Europe', capital: 'Vatican City' },

  // Oceania
  { name: 'Australia',                  code: 'AU', dialCode: '+61',  region: 'Oceania', capital: 'Canberra'        },
  { name: 'Fiji',                       code: 'FJ', dialCode: '+679', region: 'Oceania', capital: 'Suva'            },
  { name: 'Kiribati',                   code: 'KI', dialCode: '+686', region: 'Oceania', capital: 'South Tarawa'    },
  { name: 'Marshall Islands',           code: 'MH', dialCode: '+692', region: 'Oceania', capital: 'Majuro'          },
  { name: 'Micronesia',                 code: 'FM', dialCode: '+691', region: 'Oceania', capital: 'Palikir'         },
  { name: 'Nauru',                      code: 'NR', dialCode: '+674', region: 'Oceania', capital: 'Yaren'           },
  { name: 'New Zealand',                code: 'NZ', dialCode: '+64',  region: 'Oceania', capital: 'Wellington'      },
  { name: 'Palau',                      code: 'PW', dialCode: '+680', region: 'Oceania', capital: 'Ngerulmud'       },
  { name: 'Papua New Guinea',           code: 'PG', dialCode: '+675', region: 'Oceania', capital: 'Port Moresby'    },
  { name: 'Samoa',                      code: 'WS', dialCode: '+685', region: 'Oceania', capital: 'Apia'            },
  { name: 'Solomon Islands',            code: 'SB', dialCode: '+677', region: 'Oceania', capital: 'Honiara'         },
  { name: 'Tonga',                      code: 'TO', dialCode: '+676', region: 'Oceania', capital: "Nuku'alofa"      },
  { name: 'Tuvalu',                     code: 'TV', dialCode: '+688', region: 'Oceania', capital: 'Funafuti'        },
  { name: 'Vanuatu',                    code: 'VU', dialCode: '+678', region: 'Oceania', capital: 'Port Vila'       },
];
// _COUNTRIES_PLACEHOLDER exists only to preserve TypeScript field inference — never rendered
const _UNUSED = _COUNTRIES_PLACEHOLDER.length; void _UNUSED;

// ─── Myanmar Google Sheet live-fetch ─────────────────────────────────────────
const MYANMAR_SHEET_ID = '1uijPygDNfMIHUQoHYyLMd_Khe899N97m';

async function fetchMyanmarFromSheet(): Promise<MyanmarSheetData> {
  const url = `https://docs.google.com/spreadsheets/d/${MYANMAR_SHEET_ID}/gviz/tq?tqx=out:json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} — ensure the sheet is shared as "Anyone with the link can view".`);
  const text = await res.text();
  const m = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*?)\);?\s*$/);
  if (!m) throw new Error('Unexpected response — sheet may not be public.');
  const payload = JSON.parse(m[1]);
  const cols: any[] = payload.table?.cols ?? [];
  const rawRows: any[] = payload.table?.rows ?? [];
  // Use label if available, fall back to column id (A, B, C…)
  const headers = cols.map((c: any) => (c.label && c.label.trim()) ? c.label.trim() : (c.id ?? ''));
  const rows: string[][] = rawRows
    .filter((r: any) => r.c?.some((c: any) => c?.v != null))
    .map((r: any) =>
      cols.map((_, i) => {
        const cell = r.c?.[i];
        if (!cell) return '';
        const v = cell.v ?? cell.f;
        return v != null ? String(v).trim() : '';
      })
    );
  return { headers, rows };
}

const REGIONS = ['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];

const REGION_COLORS: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  Africa:   { bg: 'rgba(255,180,0,0.12)',   border: 'rgba(255,180,0,0.3)',   text: '#FFB400', dot: '#FFB400'  },
  Americas: { bg: 'rgba(0,210,255,0.1)',    border: 'rgba(0,210,255,0.28)',  text: '#00D2FF', dot: '#00D2FF'  },
  Asia:     { bg: 'rgba(255,107,53,0.1)',   border: 'rgba(255,107,53,0.28)', text: '#FF6B35', dot: '#FF6B35'  },
  Europe:   { bg: 'rgba(120,75,160,0.12)',  border: 'rgba(120,75,160,0.3)',  text: '#A97EDB', dot: '#A97EDB'  },
  Oceania:  { bg: 'rgba(0,229,160,0.1)',    border: 'rgba(0,229,160,0.28)', text: '#00E5A0', dot: '#00E5A0'  },
};

// ─── Countries Panel ──────────────────────────────────────────────────────────
const CountriesPanel: React.FC<{
  countries: Country[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  activeRegion: string;
  onRegionChange: (r: string) => void;
}> = ({ countries, loading, error, onRetry, activeRegion, onRegionChange }) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<'name' | 'dialCode' | 'code'>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return countries
      .filter((c) => {
        const regionMatch = activeRegion === 'All' || c.region === activeRegion;
        const searchMatch =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.dialCode.includes(q) ||
          c.capital.toLowerCase().includes(q);
        return regionMatch && searchMatch;
      })
      .sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      });
  }, [countries, search, activeRegion, sortKey, sortAsc]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(text);
    setTimeout(() => setCopied(null), 1600);
  };

  const handleSort = (key: 'name' | 'dialCode' | 'code') => {
    if (sortKey === key) setSortAsc((p) => !p);
    else { setSortKey(key); setSortAsc(true); }
  };

  const SortIcon = ({ col }: { col: 'name' | 'dialCode' | 'code' }) => (
    <span style={{ marginLeft: '4px', opacity: sortKey === col ? 0.9 : 0.3, fontSize: '10px' }}>
      {sortKey === col ? (sortAsc ? '↑' : '↓') : '↕'}
    </span>
  );

  const regionCounts = useMemo(() =>
    REGIONS.reduce((acc, r) => {
      acc[r] = r === 'All' ? countries.length : countries.filter((c) => c.region === r).length;
      return acc;
    }, {} as Record<string, number>), [countries]);

  // Loading / error states
  if (loading) return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid rgba(0,229,160,0.15)', borderTop: '3px solid #00E5A0' }} />
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px', margin: '0 0 6px', fontWeight: 600 }}>Loading World Countries…</p>
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px', margin: 0 }}>Fetching live data from Google Sheets</p>
      </div>
    </div>
  );

  if (error) return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '40px' }}>
      <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: 'rgba(247,118,142,0.1)', border: '1px solid rgba(247,118,142,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <i className="pi pi-exclamation-circle" style={{ color: '#F7768E', fontSize: '24px' }} />
      </div>
      <div style={{ textAlign: 'center', maxWidth: '440px' }}>
        <p style={{ color: '#F7768E', fontSize: '14px', margin: '0 0 8px', fontWeight: 600 }}>Failed to load countries data</p>
        <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px', margin: '0 0 16px', lineHeight: 1.6 }}>{error}</p>
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px', margin: '0 0 16px', lineHeight: 1.6 }}>
          Make sure the sheet <span style={{ fontFamily: 'monospace', color: 'rgba(255,255,255,0.5)' }}>1qcZPSfjRZriTwZDBaLlIWg8CshBsAxfc</span> is shared as <strong style={{ color: '#FFB400' }}>"Anyone with the link can view"</strong>.
        </p>
      </div>
      <button onClick={onRetry}
        style={{ background: 'rgba(0,229,160,0.1)', border: '1px solid rgba(0,229,160,0.3)', color: '#00E5A0', borderRadius: '9px', padding: '8px 20px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px' }}>
        <i className="pi pi-refresh" /> Retry
      </button>
    </div>
  );

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Toolbar ── */}
      <div style={{
        padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0,
        flexWrap: 'wrap', background: 'rgba(255,255,255,0.01)',
      }}>

        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: '180px' }}>
          <i className="pi pi-search" style={{
            position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
            color: searchFocused ? '#00E5A0' : 'rgba(255,255,255,0.25)',
            fontSize: '13px', pointerEvents: 'none', transition: 'color 0.2s',
          }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search country, code, capital…"
            style={{
              width: '100%', height: '36px', borderRadius: '10px',
              background: 'rgba(255,255,255,0.05)',
              border: `1px solid ${searchFocused ? 'rgba(0,229,160,0.45)' : 'rgba(255,255,255,0.09)'}`,
              color: '#fff', fontSize: '13px', paddingLeft: '34px', paddingRight: '12px',
              outline: 'none', boxSizing: 'border-box',
              boxShadow: searchFocused ? '0 0 0 3px rgba(0,229,160,0.1)' : 'none',
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{
                position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'rgba(255,255,255,0.35)', fontSize: '12px', padding: 0, lineHeight: 1,
              }}
            >✕</button>
          )}
        </div>

        {/* Stats badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '5px 12px', borderRadius: '8px',
          background: 'rgba(0,229,160,0.07)', border: '1px solid rgba(0,229,160,0.15)',
          flexShrink: 0,
        }}>
          <i className="pi pi-globe" style={{ color: '#00E5A0', fontSize: '11px' }} />
          <span style={{ color: '#00E5A0', fontSize: '12px', fontWeight: 700 }}>
            {filtered.length}
          </span>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>
            / {countries.length} countries
          </span>
        </div>
      </div>

      {/* ── Region Filter Tabs ── */}
      <div style={{
        padding: '10px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', gap: '6px', flexShrink: 0, overflowX: 'auto',
        scrollbarWidth: 'none',
      }}>
        {REGIONS.map((r) => {
          const active = activeRegion === r;
          const rc = REGION_COLORS[r] ?? { bg: 'rgba(0,229,160,0.08)', border: 'rgba(0,229,160,0.2)', text: '#00E5A0', dot: '#00E5A0' };
          return (
            <button
              key={r}
              onClick={() => onRegionChange(r)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '5px 12px', borderRadius: '8px', flexShrink: 0,
                background: active ? rc.bg : 'rgba(255,255,255,0.03)',
                border: `1px solid ${active ? rc.border : 'rgba(255,255,255,0.07)'}`,
                color: active ? rc.text : 'rgba(255,255,255,0.35)',
                fontSize: '12px', fontWeight: active ? 700 : 500,
                cursor: 'pointer', transition: 'all 0.18s',
              }}
            >
              {r !== 'All' && (
                <span style={{
                  width: '6px', height: '6px', borderRadius: '50%',
                  background: active ? rc.dot : 'rgba(255,255,255,0.2)',
                  display: 'inline-block', flexShrink: 0,
                }} />
              )}
              {r === 'All' && <i className="pi pi-globe" style={{ fontSize: '11px' }} />}
              {r}
              <span style={{
                background: active ? `${rc.dot}22` : 'rgba(255,255,255,0.07)',
                color: active ? rc.text : 'rgba(255,255,255,0.3)',
                borderRadius: '5px', fontSize: '10px', fontWeight: 700,
                padding: '1px 5px',
              }}>
                {regionCounts[r]}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Table Header ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '44px 56px 1fr 80px 100px 90px',
        padding: '8px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        flexShrink: 0, background: 'rgba(255,255,255,0.01)',
      }}>
        {[
          { label: '#',        col: null,       align: 'center' },
          { label: 'Flag',     col: null,       align: 'center' },
          { label: 'Country',  col: 'name' as const,     align: 'left'   },
          { label: 'ISO',      col: 'code' as const,     align: 'center' },
          { label: 'Dial Code',col: 'dialCode' as const, align: 'center' },
          { label: 'Region',   col: null,       align: 'left'   },
        ].map(({ label, col, align }) => (
          <div
            key={label}
            onClick={col ? () => handleSort(col) : undefined}
            style={{
              color: 'rgba(255,255,255,0.35)', fontSize: '10.5px', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.08em',
              textAlign: align as 'left' | 'center',
              cursor: col ? 'pointer' : 'default',
              userSelect: 'none',
            }}
          >
            {label}
            {col && <SortIcon col={col} />}
          </div>
        ))}
      </div>

      {/* ── Scrollable List ── */}
      <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,229,160,0.2) transparent' }}>
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '60px 20px' }}
            >
              <span style={{ fontSize: '40px' }}>🌍</span>
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px', margin: 0 }}>
                No countries match "<strong style={{ color: 'rgba(255,255,255,0.55)' }}>{search}</strong>"
              </p>
              <button
                onClick={() => { setSearch(''); onRegionChange('All'); }}
                style={{
                  background: 'rgba(0,229,160,0.08)', border: '1px solid rgba(0,229,160,0.2)',
                  color: '#00E5A0', borderRadius: '8px', padding: '6px 16px',
                  fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                }}
              >
                Clear filters
              </button>
            </motion.div>
          ) : (
            filtered.map((country, idx) => {
              const rc = REGION_COLORS[country.region];
              const flag = getFlagEmoji(country.code);
              return (
                <motion.div
                  key={country.code}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, delay: Math.min(idx * 0.012, 0.25) }}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '44px 56px 1fr 80px 100px 90px',
                    padding: '9px 20px', alignItems: 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                    transition: 'background 0.15s',
                    cursor: 'default',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.028)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  {/* # */}
                  <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '11px', textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
                    {idx + 1}
                  </div>

                  {/* Flag */}
                  <div style={{ textAlign: 'center', fontSize: '22px', lineHeight: 1 }}>
                    {flag}
                  </div>

                  {/* Country + capital */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                    <span style={{ color: 'rgba(255,255,255,0.88)', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {country.name}
                    </span>
                    <span style={{ color: 'rgba(255,255,255,0.28)', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      🏛 {country.capital}
                    </span>
                  </div>

                  {/* ISO Code */}
                  <div style={{ textAlign: 'center' }}>
                    <span
                      onClick={() => handleCopy(country.code)}
                      title="Click to copy"
                      style={{
                        display: 'inline-block',
                        padding: '3px 8px', borderRadius: '6px',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: 'rgba(255,255,255,0.6)', fontSize: '11px',
                        fontWeight: 700, letterSpacing: '0.05em',
                        fontFamily: 'monospace', cursor: 'pointer',
                        transition: 'all 0.15s',
                        ...(copied === country.code ? { background: 'rgba(0,229,160,0.15)', borderColor: 'rgba(0,229,160,0.4)', color: '#00E5A0' } : {}),
                      }}
                    >
                      {copied === country.code ? '✓' : country.code}
                    </span>
                  </div>

                  {/* Dial Code */}
                  <div style={{ textAlign: 'center' }}>
                    <span
                      onClick={() => handleCopy(country.dialCode)}
                      title="Click to copy"
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '4px',
                        padding: '3px 10px', borderRadius: '7px',
                        background: rc ? rc.bg : 'rgba(0,229,160,0.08)',
                        border: `1px solid ${rc ? rc.border : 'rgba(0,229,160,0.2)'}`,
                        color: rc ? rc.text : '#00E5A0',
                        fontSize: '12px', fontWeight: 700,
                        fontFamily: 'monospace', cursor: 'pointer',
                        transition: 'all 0.15s',
                        ...(copied === country.dialCode ? { filter: 'brightness(1.3)' } : {}),
                      }}
                    >
                      {copied === country.dialCode ? '✓ Copied' : country.dialCode}
                    </span>
                  </div>

                  {/* Region */}
                  <div>
                    <span style={{
                      fontSize: '10.5px', fontWeight: 600,
                      color: rc ? rc.text : 'rgba(255,255,255,0.4)',
                      opacity: 0.7,
                    }}>
                      {country.region}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>

        {/* Bottom padding */}
        <div style={{ height: '20px' }} />
      </div>
    </div>
  );
};

// ─── Card type theme (badge shown top-right of every hub card) ────────────────
const CARD_TYPE_THEME = {
  'reference-dataset': {
    label: 'Reference Dataset',
    icon:   'pi-database',
    bg:     'rgba(0,229,160,0.07)',
    border: 'rgba(0,229,160,0.22)',
    text:   '#00E5A0',
    dot:    '#00E5A0',
  },
  'live-connector': {
    label: 'Live Connector',
    icon:   'pi-wifi',
    bg:     'rgba(30,100,220,0.1)',
    border: 'rgba(80,140,255,0.32)',
    text:   '#5B9EF5',
    dot:    '#5B9EF5',
  },
} as const;
type CardType = keyof typeof CARD_TYPE_THEME;

// ─── Hub Dataset Cards ────────────────────────────────────────────────────────
const HUB_DATASETS: Array<{
  id: string; emoji: string; label: string; desc: string; count: string;
  accent: string; accentBg: string; accentBorder: string;
  tags: string[]; available: boolean; type: CardType;
}> = [
  {
    id: 'countries',
    emoji: '🌍',
    label: 'World Countries',
    desc: 'Live data from Google Sheets — flags, dial prefix codes, capitals & ISO codes across all regions',
    count: '195 countries',
    accent: '#00E5A0',
    accentBg: 'rgba(0,229,160,0.1)',
    accentBorder: 'rgba(0,229,160,0.25)',
    tags: ['Flags', 'Dial Codes', 'Capitals', 'ISO Codes'],
    available: true,
    type: 'reference-dataset',
  },
  {
    id: 'myanmar',
    emoji: '🇲🇲',
    label: 'Myanmar Administrative',
    desc: 'Live from Google Sheets — dynamic columns, states/regions, districts & townships with full-text search',
    count: '282+ townships',
    accent: '#00E5A0',
    accentBg: 'rgba(0,229,160,0.1)',
    accentBorder: 'rgba(0,229,160,0.25)',
    tags: ['Live Sheet', 'Dynamic Columns', 'States/Regions', 'Townships'],
    available: true,
    type: 'reference-dataset' as CardType,
  },
  {
    id: 'nrc',
    emoji: '🪪',
    label: 'Myanmar NRC Format',
    desc: 'Township NRC codes, citizenship types & interactive ID format builder for all 14 states/regions',
    count: `${NRC_DATA.length} township codes`,
    accent: '#00E5A0',
    accentBg: 'rgba(0,229,160,0.1)',
    accentBorder: 'rgba(0,229,160,0.25)',
    tags: ['Township Codes', 'Citizenship Types', 'NRC Builder', '14 States'],
    available: true,
    type: 'reference-dataset' as CardType,
  },
  {
    id: 'gsheets',
    emoji: '📊',
    label: 'Google Sheets',
    desc: 'Connect, browse, search, sort & export data from any Google Sheet via API Key or public URL',
    count: 'Live connector',
    accent: '#5B9EF5',
    accentBg: 'rgba(30,100,220,0.1)',
    accentBorder: 'rgba(80,140,255,0.28)',
    tags: ['API Key', 'Public Sheets', 'Paste CSV', 'Live Data'],
    available: true,
    type: 'live-connector' as CardType,
  },
  {
    id: 'currencies',
    emoji: '💱',
    label: 'World Currencies',
    desc: 'ISO 4217 currency codes, symbols, decimals & countries across all regions',
    count: `${CURRENCIES.length} currencies`,
    accent: '#00E5A0',
    accentBg: 'rgba(0,229,160,0.1)',
    accentBorder: 'rgba(0,229,160,0.25)',
    tags: ['ISO 4217', 'Symbols', 'Decimals', 'Regions'],
    available: true,
    type: 'reference-dataset' as CardType,
  },
  {
    id: 'timezones',
    emoji: '🕐',
    label: 'Time Zones',
    desc: 'IANA time zones with UTC/DST offsets, abbreviations & representative cities',
    count: `${TIMEZONES.length} IANA zones`,
    accent: '#00E5A0',
    accentBg: 'rgba(0,229,160,0.1)',
    accentBorder: 'rgba(0,229,160,0.25)',
    tags: ['UTC Offsets', 'DST', 'IANA', 'Abbreviations'],
    available: true,
    type: 'reference-dataset' as CardType,
  },
  {
    id: 'languages',
    emoji: '🗣️',
    label: 'Languages',
    desc: 'Major world languages with ISO 639 codes, native names, speaker counts & language families',
    count: `${LANGUAGES.length} languages`,
    accent: '#00E5A0',
    accentBg: 'rgba(0,229,160,0.1)',
    accentBorder: 'rgba(0,229,160,0.25)',
    tags: ['ISO 639', 'Native Names', 'Speakers', 'Families'],
    available: true,
    type: 'reference-dataset' as CardType,
  },
  {
    id: 'airports',
    emoji: '✈️',
    label: 'Airports',
    desc: 'Major international airports with IATA/ICAO codes, cities, countries & coordinates',
    count: `${AIRPORTS.length} airports`,
    accent: '#00E5A0',
    accentBg: 'rgba(0,229,160,0.1)',
    accentBorder: 'rgba(0,229,160,0.25)',
    tags: ['IATA', 'ICAO', 'Coordinates', 'Regions'],
    available: true,
    type: 'reference-dataset' as CardType,
  },
  {
    id: 'holidays',
    emoji: '🎉',
    label: 'Public Holidays',
    desc: '2025 public holidays for 40+ countries — filter by month or country, all types included',
    count: `${HOLIDAYS_2025.length} holidays · 2025`,
    accent: '#00E5A0',
    accentBg: 'rgba(0,229,160,0.1)',
    accentBorder: 'rgba(0,229,160,0.25)',
    tags: ['2025', 'National', 'By Month', '40+ Countries'],
    available: true,
    type: 'reference-dataset' as CardType,
  },
];

// ─── Main Page ────────────────────────────────────────────────────────────────
export const DataHubPage: React.FC = () => {
  type ViewId = 'hub'|'countries'|'myanmar'|'nrc'|'gsheets'|'currencies'|'timezones'|'languages'|'airports'|'holidays';
  const [view, setView] = useState<ViewId>('hub');
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [activeRegion, setActiveRegion] = useState('All');
  const [myanmarActiveState, setMyanmarActiveState] = useState('All');
  const [nrcActiveState,     setNrcActiveState]     = useState('All');
  const [hubSearch,          setHubSearch]          = useState('');
  const [hubSearchFocused,   setHubSearchFocused]   = useState(false);
  const downloadRef = useRef<HTMLDivElement>(null);

  // ── Live countries state (loaded from Google Sheets, never cached in localStorage) ──
  const [countries,        setCountries]        = useState<Country[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(false);
  const [countriesError,   setCountriesError]   = useState('');

  const loadCountries = useCallback(async () => {
    setCountriesLoading(true);
    setCountriesError('');
    try {
      const data = await fetchCountriesFromSheet();
      setCountries(data);
    } catch (e: any) {
      setCountriesError(e.message ?? 'Unknown error fetching countries');
    } finally {
      setCountriesLoading(false);
    }
  }, []);

  // Fetch once when user opens the countries view; re-fetch only if data is empty or error
  useEffect(() => {
    if (view === 'countries' && countries.length === 0 && !countriesLoading) {
      loadCountries();
    }
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Live Myanmar sheet state (no localStorage) ────────────────────────────
  const [myanmarSheet,        setMyanmarSheet]        = useState<MyanmarSheetData | null>(null);
  const [myanmarSheetLoading, setMyanmarSheetLoading] = useState(false);
  const [myanmarSheetError,   setMyanmarSheetError]   = useState('');

  const loadMyanmarSheet = useCallback(async () => {
    setMyanmarSheetLoading(true);
    setMyanmarSheetError('');
    try {
      const data = await fetchMyanmarFromSheet();
      setMyanmarSheet(data);
    } catch (e: any) {
      setMyanmarSheetError(e.message ?? 'Unknown error fetching Myanmar data');
    } finally {
      setMyanmarSheetLoading(false);
    }
  }, []);

  useEffect(() => {
    if (view === 'myanmar' && !myanmarSheet && !myanmarSheetLoading) {
      loadMyanmarSheet();
    }
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  // Countries scoped to the active region (used by all download functions)
  const downloadData = useMemo(() =>
    activeRegion === 'All'
      ? countries
      : countries.filter(c => c.region === activeRegion),
  [activeRegion, countries]);

  // Myanmar scoped to the active state
  // Myanmar downloads are handled inside MyanmarPanel itself (dynamic columns)
  const myanmarRowCount = myanmarSheet?.rows.length ?? 0;

  // Derive filename suffix from region/state
  const filenameSuffix = activeRegion === 'All' ? '' : `-${activeRegion.toLowerCase()}`;

  // NRC scoped to active state
  const nrcDownloadData = useMemo(() => {
    if (nrcActiveState === 'All') return NRC_DATA;
    return NRC_DATA.filter(e => e.stateRegion === nrcActiveState);
  }, [nrcActiveState]);
  const nrcFilenameSuffix = nrcActiveState === 'All' ? '' : `-${nrcActiveState.toLowerCase().replace(/\s+/g, '-')}`;

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (downloadRef.current && !downloadRef.current.contains(e.target as Node)) {
        setDownloadOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const downloadJSON = () => {
    const data = downloadData.map(c => ({
      name: c.name, iso_code: c.code, dial_code: c.dialCode,
      region: c.region, capital: c.capital,
      flag: getFlagEmoji(c.code),
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `world-countries${filenameSuffix}.json`; a.click();
    URL.revokeObjectURL(url);
    setDownloadOpen(false);
  };

  const downloadCSV = () => {
    const header = 'Name,ISO Code,Dial Code,Region,Capital,Flag';
    const rows = downloadData.map(c =>
      `"${c.name}","${c.code}","${c.dialCode}","${c.region}","${c.capital}","${getFlagEmoji(c.code)}"`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `world-countries${filenameSuffix}.csv`; a.click();
    URL.revokeObjectURL(url);
    setDownloadOpen(false);
  };

  const downloadExcel = () => {
    const data = downloadData.map(c => ({
      Name: c.name, 'ISO Code': c.code, 'Dial Code': c.dialCode,
      Region: c.region, Capital: c.capital, Flag: getFlagEmoji(c.code),
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Countries');
    XLSX.writeFile(wb, `world-countries${filenameSuffix}.xlsx`);
    setDownloadOpen(false);
  };

  const downloadPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    const title = activeRegion === 'All'
      ? 'World Countries Directory'
      : `World Countries — ${activeRegion}`;
    doc.setFontSize(14);
    doc.text(title, 14, 15);
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(`${downloadData.length} countries — generated by InnoScript DataHub`, 14, 22);
    autoTable(doc, {
      startY: 28,
      head: [['Flag', 'Country', 'ISO Code', 'Dial Code', 'Capital', 'Region']],
      body: downloadData.map(c => [
        getFlagEmoji(c.code), c.name, c.code, c.dialCode, c.capital, c.region,
      ]),
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [0, 90, 60], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 250, 248] },
    });
    doc.save(`world-countries${filenameSuffix}.pdf`);
    setDownloadOpen(false);
  };

  // Myanmar downloads are now self-contained inside MyanmarPanel (dynamic columns).

  // ── NRC download functions ────────────────────────────────────────────────
  const downloadNrcJSON = () => {
    const data = nrcDownloadData.map(e => ({
      state_code: e.stateCode, state_region: e.stateRegion,
      township_code: e.townshipCode, township_name: e.townshipName,
      nrc_format: `${e.stateCode}/${e.townshipCode}(N)xxxxxx`,
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `myanmar-nrc-codes${nrcFilenameSuffix}.json`; a.click();
    URL.revokeObjectURL(url); setDownloadOpen(false);
  };
  const downloadNrcCSV = () => {
    const header = 'State Code,State/Region,Township Code,Township Name,NRC Format';
    const rows = nrcDownloadData.map(e =>
      `"${e.stateCode}","${e.stateRegion}","${e.townshipCode}","${e.townshipName}","${e.stateCode}/${e.townshipCode}(N)xxxxxx"`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `myanmar-nrc-codes${nrcFilenameSuffix}.csv`; a.click();
    URL.revokeObjectURL(url); setDownloadOpen(false);
  };
  const downloadNrcExcel = () => {
    const data = nrcDownloadData.map(e => ({
      'State Code': e.stateCode, 'State/Region': e.stateRegion,
      'Township Code': e.townshipCode, 'Township Name': e.townshipName,
      'NRC Format': `${e.stateCode}/${e.townshipCode}(N)xxxxxx`,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'NRC Codes');
    XLSX.writeFile(wb, `myanmar-nrc-codes${nrcFilenameSuffix}.xlsx`);
    setDownloadOpen(false);
  };
  const downloadNrcPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    const title = nrcActiveState === 'All' ? 'Myanmar NRC Township Codes' : `Myanmar NRC — ${nrcActiveState}`;
    doc.setFontSize(14); doc.text(title, 14, 15);
    doc.setFontSize(9); doc.setTextColor(120);
    doc.text(`${nrcDownloadData.length} codes — generated by InnoScript DataHub`, 14, 22);
    autoTable(doc, {
      startY: 28,
      head: [['State #', 'State/Region', 'Township Code', 'Township Name', 'NRC Format']],
      body: nrcDownloadData.map(e => [
        e.stateCode, e.stateRegion, e.townshipCode, e.townshipName,
        `${e.stateCode}/${e.townshipCode}(N)xxxxxx`,
      ]),
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [180, 20, 100], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [252, 245, 250] },
    });
    doc.save(`myanmar-nrc-codes${nrcFilenameSuffix}.pdf`);
    setDownloadOpen(false);
  };

  const COUNTRIES_DOWNLOAD_OPTIONS = [
    { label: 'JSON', icon: 'pi pi-code',    ext: '.json', color: '#FFB400', fn: downloadJSON  },
    { label: 'CSV',  icon: 'pi pi-list',    ext: '.csv',  color: '#00D2FF', fn: downloadCSV   },
    { label: 'Excel',icon: 'pi pi-table',   ext: '.xlsx', color: '#00E5A0', fn: downloadExcel },
    { label: 'PDF',  icon: 'pi pi-file-pdf',ext: '.pdf',  color: '#FF3CAC', fn: downloadPDF   },
  ];
  const NRC_DOWNLOAD_OPTIONS = [
    { label: 'JSON', icon: 'pi pi-code',     ext: '.json', color: '#FFB400', fn: downloadNrcJSON  },
    { label: 'CSV',  icon: 'pi pi-list',     ext: '.csv',  color: '#00D2FF', fn: downloadNrcCSV   },
    { label: 'Excel',icon: 'pi pi-table',    ext: '.xlsx', color: '#00E5A0', fn: downloadNrcExcel },
    { label: 'PDF',  icon: 'pi pi-file-pdf', ext: '.pdf',  color: '#FF3CAC', fn: downloadNrcPDF   },
  ];
  // Myanmar downloads handled inside MyanmarPanel — only countries + NRC use header dropdown
  const DOWNLOAD_OPTIONS = view === 'nrc' ? NRC_DOWNLOAD_OPTIONS : COUNTRIES_DOWNLOAD_OPTIONS;
  const activeDownloadCount = view === 'nrc' ? nrcDownloadData.length : downloadData.length;
  const activeFilenameBase = view === 'nrc' ? `myanmar-nrc-codes${nrcFilenameSuffix}` : `world-countries${filenameSuffix}`;
  const activeFilterLabel = view === 'nrc' ? nrcActiveState : activeRegion;
  const ACCENT_MAP: Record<string, string> = {
    hub: '#00E5A0', countries: '#00E5A0', myanmar: '#FF6B35', nrc: '#FF3CAC',
    gsheets: '#1E64DC', currencies: '#FFB400', timezones: '#00D2FF',
    languages: '#9ECE6A', airports: '#A97EDB', holidays: '#FF9E64',
  };
  const ICON_MAP: Record<string, string> = {
    hub: 'pi-database', countries: 'pi-globe', myanmar: 'pi-map', nrc: 'pi-id-card',
    gsheets: 'pi-file-excel', currencies: 'pi-money-bill', timezones: 'pi-clock',
    languages: 'pi-comments', airports: 'pi-send', holidays: 'pi-calendar',
  };
  const TITLE_MAP: Record<string, string> = {
    hub: 'DataHub', countries: 'World Countries', myanmar: 'Myanmar Administrative',
    nrc: 'Myanmar NRC Format', gsheets: 'Google Sheets', currencies: 'World Currencies',
    timezones: 'Time Zones', languages: 'World Languages', airports: 'Airports', holidays: 'Public Holidays',
  };
  const SUBTITLE_MAP: Record<string, string> = {
    hub: '...', countries: `${countries.length > 0 ? countries.length : '195+'} countries · flags · dial codes · capitals · live from Google Sheets`,
    myanmar: `${myanmarRowCount > 0 ? myanmarRowCount : '282+'} rows · dynamic columns · live from Google Sheets`,
    nrc: `${NRC_DATA.length} township codes · 14 states/regions · interactive NRC builder`,
    gsheets: 'Live connector — API Key, public URL, or paste CSV · export JSON/CSV/Excel/PDF',
    currencies: `${CURRENCIES.length} currencies · ISO 4217 · symbols · decimals`,
    timezones: `${TIMEZONES.length} IANA zones · UTC/DST offsets · abbreviations`,
    languages: `${LANGUAGES.length} languages · ISO 639 · native names · speaker counts`,
    airports: `${AIRPORTS.length} airports · IATA/ICAO · coordinates · regions`,
    holidays: `${HOLIDAYS_2025.length} holidays · 2025 · 40+ countries · filter by month`,
  };
  const activeAccentColor = ACCENT_MAP[view] ?? '#00E5A0';

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>

      {/* ── Header ── */}
      <div style={{
        padding: '16px 20px 14px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(4,8,15,0.6)',
        backdropFilter: 'blur(20px)',
        display: 'flex', alignItems: 'center', gap: '12px',
        flexShrink: 0,
      }}>
        {/* Back button — sub-pages only */}
        {view !== 'hub' && (
          <motion.button
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => { setView('hub'); setActiveRegion('All'); setMyanmarActiveState('All'); setNrcActiveState('All'); }}
            whileHover={{ background: 'rgba(255,255,255,0.1)', borderColor: `${activeAccentColor}60` } as React.CSSProperties}
            whileTap={{ scale: 0.93 }}
            style={{
              width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0,
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'rgba(255,255,255,0.7)',
            }}
          >
            <i className="pi pi-arrow-left" style={{ fontSize: '13px' }} />
          </motion.button>
        )}

        {/* Icon */}
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
          background: `${activeAccentColor}18`,
          border: `1px solid ${activeAccentColor}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i
            className={`pi ${ICON_MAP[view] ?? 'pi-database'}`}
            style={{ color: activeAccentColor, fontSize: '15px' }}
          />
        </div>

        {/* Titles */}
        <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
          <div style={{ color: '#fff', fontWeight: 800, fontSize: '15px' }}>
            {TITLE_MAP[view] ?? 'DataHub'}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {view === 'hub'
              ? 'Reference datasets & data management hub'
              : (SUBTITLE_MAP[view] ?? '')}
          </div>
        </div>

        {/* Breadcrumb — sub-pages only */}
        {view !== 'hub' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', flexShrink: 0 }}
          >
            <span
              onClick={() => { setView('hub'); setActiveRegion('All'); setMyanmarActiveState('All'); setNrcActiveState('All'); }}
              style={{ cursor: 'pointer', color: `${activeAccentColor}99`, fontWeight: 600 }}
            >
              DataHub
            </span>
            <i className="pi pi-angle-right" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }} />
            <span style={{ color: 'rgba(255,255,255,0.45)' }}>{TITLE_MAP[view] ?? ''}</span>
          </motion.div>
        )}

        {/* ── Download dropdown (countries & nrc only; myanmar/gsheets handle downloads internally) ── */}
        {(view === 'countries' || view === 'nrc') && (
          <motion.div
            ref={downloadRef}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ position: 'relative', flexShrink: 0 }}
          >
            {/* Trigger button */}
            <motion.button
              onClick={() => setDownloadOpen(o => !o)}
              whileHover={{ background: `${activeAccentColor}25`, borderColor: `${activeAccentColor}80` } as React.CSSProperties}
              whileTap={{ scale: 0.95 }}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '7px 13px', borderRadius: '9px',
                background: downloadOpen ? `${activeAccentColor}20` : `${activeAccentColor}0F`,
                border: `1px solid ${downloadOpen ? `${activeAccentColor}80` : `${activeAccentColor}35`}`,
                cursor: 'pointer', color: activeAccentColor,
                transition: 'background 0.15s, border-color 0.15s',
              }}
            >
              <i className="pi pi-download" style={{ fontSize: '12px' }} />
              <span style={{ fontSize: '12px', fontWeight: 700 }}>
                Download
                {activeFilterLabel !== 'All' && (
                  <>
                    <span style={{ opacity: 0.45, fontWeight: 500, margin: '0 3px' }}>·</span>
                    <span style={{ opacity: 0.85 }}>{activeFilterLabel}</span>
                    <span style={{
                      marginLeft: '5px',
                      background: `${activeAccentColor}28`,
                      borderRadius: '5px',
                      padding: '1px 5px',
                      fontSize: '10px',
                      fontWeight: 700,
                      verticalAlign: 'middle',
                    }}>{activeDownloadCount}</span>
                  </>
                )}
              </span>
              <motion.i
                className="pi pi-chevron-down"
                animate={{ rotate: downloadOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                style={{ fontSize: '10px', opacity: 0.7 }}
              />
            </motion.button>

            {/* Dropdown panel */}
            <AnimatePresence>
              {downloadOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    width: '190px', zIndex: 999,
                    background: 'rgba(8,14,26,0.97)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '13px',
                    boxShadow: '0 16px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,229,160,0.08)',
                    backdropFilter: 'blur(24px)',
                    overflow: 'hidden',
                    padding: '6px',
                  }}
                >
                  {/* Header label */}
                  <div style={{
                    padding: '7px 11px 6px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    marginBottom: '4px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      Export as
                    </span>
                    <span style={{
                      background: `${activeAccentColor}18`,
                      border: `1px solid ${activeAccentColor}35`,
                      color: activeAccentColor,
                      borderRadius: '5px', fontSize: '10px', fontWeight: 700, padding: '1px 6px',
                    }}>
                      {activeDownloadCount} rows
                    </span>
                  </div>

                  {DOWNLOAD_OPTIONS.map((opt) => (
                    <motion.button
                      key={opt.label}
                      onClick={opt.fn}
                      whileHover={{ background: `${opt.color}14` } as React.CSSProperties}
                      whileTap={{ scale: 0.97 }}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '11px',
                        padding: '9px 11px', borderRadius: '8px',
                        background: 'transparent', border: 'none',
                        cursor: 'pointer', textAlign: 'left',
                        transition: 'background 0.15s',
                      }}
                    >
                      {/* Colored icon box */}
                      <div style={{
                        width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
                        background: `${opt.color}18`,
                        border: `1px solid ${opt.color}35`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <i className={opt.icon} style={{ color: opt.color, fontSize: '12px' }} />
                      </div>
                      {/* Labels */}
                      <div>
                        <div style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>{opt.label}</div>
                        <div style={{ color: 'rgba(255,255,255,0.28)', fontSize: '10.5px' }}>{activeFilenameBase}{opt.ext}</div>
                      </div>
                      {/* Arrow */}
                      <i className="pi pi-arrow-down" style={{ marginLeft: 'auto', fontSize: '10px', color: opt.color, opacity: 0.7 }} />
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ── Hub search box (hub view only) ── */}
        {view === 'hub' && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'relative', display: 'flex', alignItems: 'center',
              gap: '8px', flexShrink: 0,
              width: hubSearchFocused ? '210px' : '168px',
              transition: 'width 0.25s cubic-bezier(0.16,1,0.3,1)',
            }}
          >
            {/* Search icon */}
            <i
              className="pi pi-search"
              style={{
                position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)',
                fontSize: '11px',
                color: hubSearchFocused ? 'rgba(0,229,160,0.75)' : 'rgba(255,255,255,0.28)',
                pointerEvents: 'none',
                transition: 'color 0.2s',
                zIndex: 1,
              }}
            />
            <input
              type="text"
              placeholder="Search datasets…"
              value={hubSearch}
              onChange={e => setHubSearch(e.target.value)}
              onFocus={() => setHubSearchFocused(true)}
              onBlur={() => setHubSearchFocused(false)}
              style={{
                width: '100%',
                height: '34px',
                paddingLeft: '30px',
                paddingRight: hubSearch ? '28px' : '12px',
                borderRadius: '10px',
                background: hubSearchFocused
                  ? 'rgba(0,229,160,0.07)'
                  : 'rgba(255,255,255,0.05)',
                border: `1px solid ${hubSearchFocused ? 'rgba(0,229,160,0.45)' : 'rgba(255,255,255,0.1)'}`,
                color: '#fff',
                fontSize: '12px',
                outline: 'none',
                boxShadow: hubSearchFocused ? '0 0 0 3px rgba(0,229,160,0.08)' : 'none',
                transition: 'background 0.2s, border-color 0.2s, box-shadow 0.2s',
              }}
            />
            {/* Clear button */}
            {hubSearch && (
              <button
                onClick={() => setHubSearch('')}
                style={{
                  position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)',
                  width: '16px', height: '16px', borderRadius: '50%',
                  background: 'rgba(255,255,255,0.12)', border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', padding: 0, flexShrink: 0,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,229,160,0.25)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
              >
                <i className="pi pi-times" style={{ fontSize: '8px', color: 'rgba(255,255,255,0.7)' }} />
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* ── Body ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <AnimatePresence mode="wait">

          {/* Hub card grid */}
          {view === 'hub' && (
            <motion.div
              key="hub"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={{
                flex: 1, overflowY: 'auto', padding: '28px 24px',
                scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,229,160,0.15) transparent',
              }}
            >
              {/* ── Two sections: Live Connectors first, then Reference Datasets ── */}
              {(['live-connector', 'reference-dataset'] as CardType[]).map((sectionType) => {
                const group = HUB_DATASETS.filter(ds =>
                  ds.type === sectionType &&
                  (hubSearch.trim() === '' ||
                    ds.label.toLowerCase().includes(hubSearch.toLowerCase()) ||
                    ds.desc.toLowerCase().includes(hubSearch.toLowerCase()) ||
                    ds.tags.some(t => t.toLowerCase().includes(hubSearch.toLowerCase())))
                );
                const sct = CARD_TYPE_THEME[sectionType];
                const isLiveSection = sectionType === 'live-connector';
                if (group.length === 0) return null;
                return (
                  <div key={sectionType} style={{ marginBottom: isLiveSection ? '36px' : 0 }}>

                    {/* Section header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                      {/* Left accent bar */}
                      <div style={{
                        width: '3px', height: '20px', borderRadius: '2px', flexShrink: 0,
                        background: `linear-gradient(180deg, ${sct.dot}, ${sct.dot}33)`,
                      }} />
                      {/* Pulse / icon */}
                      {isLiveSection ? (
                        <div style={{ position: 'relative', width: '16px', height: '16px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <motion.span
                            animate={{ scale: [1, 2.4, 1], opacity: [0.45, 0, 0.45] }}
                            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                            style={{ position: 'absolute', width: '8px', height: '8px', borderRadius: '50%', background: sct.dot }}
                          />
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: sct.dot, display: 'block', position: 'relative', zIndex: 1 }} />
                        </div>
                      ) : (
                        <div style={{
                          width: '22px', height: '22px', borderRadius: '6px', flexShrink: 0,
                          background: `${sct.dot}12`, border: `1px solid ${sct.dot}25`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <i className={`pi ${sct.icon}`} style={{ color: sct.text, fontSize: '10px' }} />
                        </div>
                      )}
                      {/* Label */}
                      <span style={{ color: sct.text, fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                        {isLiveSection ? 'Live Connectors' : 'Reference Datasets'}
                      </span>
                      {/* Count */}
                      <span style={{
                        padding: '2px 8px', borderRadius: '5px',
                        background: `${sct.dot}0E`, border: `1px solid ${sct.dot}22`,
                        color: sct.text, fontSize: '10px', fontWeight: 700,
                      }}>
                        {group.length}
                      </span>
                      {/* Right line */}
                      <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, ${sct.dot}22, transparent)` }} />
                    </div>

                    {/* Cards grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '14px' }}>
                      {group.map((ds, i) => (
                  <motion.div
                    key={ds.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => ds.available && setView(ds.id as ViewId)}
                    whileHover={ds.available ? { y: -3, scale: 1.012 } : {}}
                    whileTap={ds.available ? { scale: 0.975 } : {}}
                    style={{
                      borderRadius: '16px',
                      background: 'rgba(255,255,255,0.03)',
                      border: `1px solid ${ds.available ? ds.accentBorder : 'rgba(255,255,255,0.07)'}`,
                      padding: '20px',
                      cursor: ds.available ? 'pointer' : 'default',
                      position: 'relative',
                      overflow: 'hidden',
                      opacity: ds.available ? 1 : 0.52,
                      boxShadow: ds.available ? `0 4px 24px ${ds.accent}14` : 'none',
                      transition: 'box-shadow 0.2s, border-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (ds.available) {
                        const el = e.currentTarget as HTMLDivElement;
                        el.style.boxShadow = `0 8px 36px ${ds.accent}30`;
                        el.style.borderColor = ds.accent + '80';
                      }
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.boxShadow = ds.available ? `0 4px 24px ${ds.accent}14` : 'none';
                      el.style.borderColor = ds.available ? ds.accentBorder : 'rgba(255,255,255,0.07)';
                    }}
                  >
                    {/* Glow corner */}
                    <div style={{
                      position: 'absolute', top: 0, right: 0, width: '90px', height: '90px',
                      background: `radial-gradient(ellipse at top right, ${ds.accent}1A, transparent 70%)`,
                      pointerEvents: 'none',
                    }} />

                    {/* Coming soon ribbon */}
                    {!ds.available && (
                      <div style={{
                        position: 'absolute', top: '14px', right: '-24px',
                        background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.35)',
                        fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em',
                        padding: '3px 30px', transform: 'rotate(35deg)',
                        textTransform: 'uppercase',
                      }}>
                        Soon
                      </div>
                    )}

                    {/* Icon + type badge row */}
                    {(() => {
                      const ct = CARD_TYPE_THEME[ds.type];
                      const isLive = ds.type === 'live-connector';
                      return (
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
                          <div style={{
                            width: '48px', height: '48px', borderRadius: '13px',
                            background: ds.accentBg, border: `1px solid ${ds.accentBorder}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '24px',
                          }}>
                            {ds.emoji}
                          </div>
                          <div style={{
                            display: 'flex', alignItems: 'center', gap: '5px',
                            padding: '4px 10px', borderRadius: '7px',
                            background: ct.bg, border: `1px solid ${ct.border}`,
                          }}>
                            {isLive ? (
                              <motion.span
                                animate={{ opacity: [1, 0.2, 1], scale: [1, 1.45, 1] }}
                                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                                style={{ width: '5px', height: '5px', borderRadius: '50%', background: ct.dot, display: 'inline-block', flexShrink: 0 }}
                              />
                            ) : (
                              <i className={`pi ${ct.icon}`} style={{ color: ct.text, fontSize: '9px' }} />
                            )}
                            <span style={{ color: ct.text, fontSize: '10px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                              {ct.label}
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Label + desc */}
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ color: '#fff', fontWeight: 800, fontSize: '14px', marginBottom: '5px' }}>{ds.label}</div>
                      <div style={{ color: 'rgba(255,255,255,0.38)', fontSize: '12px', lineHeight: 1.55 }}>{ds.desc}</div>
                    </div>

                    {/* Tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '14px' }}>
                      {ds.tags.map((tag) => (
                        <span key={tag} style={{
                          padding: '2px 8px', borderRadius: '5px',
                          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                          color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontWeight: 600,
                        }}>
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Footer */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ color: ds.available ? ds.accent : 'rgba(255,255,255,0.22)', fontSize: '11.5px', fontWeight: 700 }}>
                        {ds.count}
                      </span>
                      {ds.available && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: ds.accent, fontSize: '11px', fontWeight: 700 }}>
                          Explore
                          <i className="pi pi-arrow-right" style={{ fontSize: '10px' }} />
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                    </div>
                  </div>
                );
              })}

              {/* ── No-results empty state ── */}
              {hubSearch.trim() !== '' && HUB_DATASETS.filter(ds =>
                ds.label.toLowerCase().includes(hubSearch.toLowerCase()) ||
                ds.desc.toLowerCase().includes(hubSearch.toLowerCase()) ||
                ds.tags.some(t => t.toLowerCase().includes(hubSearch.toLowerCase()))
              ).length === 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 20px', gap: '12px' }}>
                  <div style={{ fontSize: '36px', opacity: 0.4 }}>🔍</div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', fontWeight: 700 }}>No datasets found</div>
                  <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px' }}>
                    No results for <span style={{ color: 'rgba(0,229,160,0.7)', fontWeight: 700 }}>"{hubSearch}"</span>
                  </div>
                  <button
                    onClick={() => setHubSearch('')}
                    style={{ marginTop: '4px', padding: '7px 18px', borderRadius: '9px', background: 'rgba(0,229,160,0.08)', border: '1px solid rgba(0,229,160,0.25)', color: '#00E5A0', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Clear search
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Countries list */}
          {view === 'countries' && (
            <motion.div
              key="countries"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <CountriesPanel
                countries={countries}
                loading={countriesLoading}
                error={countriesError}
                onRetry={loadCountries}
                activeRegion={activeRegion}
                onRegionChange={setActiveRegion}
              />
            </motion.div>
          )}

          {/* Google Sheets panel */}
          {view === 'gsheets' && (
            <motion.div
              key="gsheets"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <GoogleSheetsPanel />
            </motion.div>
          )}

          {/* Currencies panel */}
          {view === 'currencies' && (
            <motion.div key="currencies" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <CurrenciesPanel />
            </motion.div>
          )}

          {/* Time Zones panel */}
          {view === 'timezones' && (
            <motion.div key="timezones" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <TimeZonesPanel />
            </motion.div>
          )}

          {/* Languages panel */}
          {view === 'languages' && (
            <motion.div key="languages" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <LanguagesPanel />
            </motion.div>
          )}

          {/* Airports panel */}
          {view === 'airports' && (
            <motion.div key="airports" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <AirportsPanel />
            </motion.div>
          )}

          {/* Holidays panel */}
          {view === 'holidays' && (
            <motion.div key="holidays" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <HolidaysPanel />
            </motion.div>
          )}

          {/* NRC panel */}
          {view === 'nrc' && (
            <motion.div
              key="nrc"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <MyanmarNRCPanel activeState={nrcActiveState} onStateChange={setNrcActiveState} />
            </motion.div>
          )}

          {/* Myanmar panel */}
          {view === 'myanmar' && (
            <motion.div
              key="myanmar"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <MyanmarPanel
                sheetData={myanmarSheet}
                loading={myanmarSheetLoading}
                error={myanmarSheetError}
                onRetry={loadMyanmarSheet}
                activeFilter={myanmarActiveState}
                onFilterChange={setMyanmarActiveState}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

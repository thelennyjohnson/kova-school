import { normalizeLocale } from '../core/languages';
import { S } from '../core/state';

export interface LearningConcept { id: string; name: string; idea: string; example: string }

const NAMES: Record<string, string> = {
  'm-number':'Darajar wuri da kusantawa','m-addsub':'Haɗawa da ragewa','m-multdiv':'Ninkawa da rabawa','m-factors':'Abubuwan rabawa, yawaita da lambobin farko','m-order':'Tsarin ayyukan lissafi','m-integers':'Lambobi marasa kyau','m-fractions':'Fahimtar kaso','m-decimals':'Lambobin goma-goma','m-fracops':'Ayyuka da kaso','m-indices':'Ƙarfi da tushen lamba','m-percent':'Kashi dari','m-ratio':'Rabo da daidaito','g-angles':'Kusurwoyi da layuka','g-area':'Kewayen siffa da faɗi','s-data':'Matsakaici da bayanai','a-expr':'Bayanan algebra','a-lineq':'Daidaitattun lissafi masu layi','a-expand':'Faɗaɗawa da warwarewa','a-ineq':'Rashin daidaito','a-simul':'Daidaitattun lissafi biyu','a-quad':'Daidaitattun lissafi masu murabba’i','a-seq':'Jerin lambobi','g-pyth':'Ka’idar Pythagoras','g-circle':'Da’ira: kewayenta da faɗinta','g-vol':'Ƙara da faɗin saman siffa','s-prob':'Yiwuwar faruwa','g-trig':'Rabonnin trigonometry','a-graphs':'Zanen layi madaidaici','a-log':'Logarithms da dokokin index','g-circthm':'Ka’idojin da’ira','a-diff':'Bambantawa (calculus 1)','a-int':'Haɗawa (calculus 2)',
  'p-units':'Ma’auni da raka’a','p-motion':'Sauri, gudu da hanzari','p-uam':'Daidaitattun motsi','p-forces':'Ƙarfi da dokokin Newton','p-pressure':'Matsi da yawa','p-work':'Aiki, kuzari da iko','p-heat':'Zafi da yanayin zafi','p-gas':'Dokokin iskar gas','p-elec1':'Wutar lantarki tsayayyiya da caji','p-circuits':'Halittar wutar lantarki, voltage da dokar Ohm','p-epower':'Kuzari da ikon lantarki','p-waves':'Raƙuman ruwa da sauti','p-light':'Haske: tunani da karkata','p-magnet':'Maganadisu da samar da wuta','p-vectors':'Vectors da daidaiton ƙarfi','p-atomic':'Atom da rediyoaktif',
  'e-nouns':'Sunaye da wakilan suna','e-verbs':'Ayyuka da lokuta','e-vocab':'Kalmomi: masu ma’ana iri ɗaya da kishiyoyi','e-spell':'Haruffa da tsarin kalma','e-adj':'Siffofi da bayanin aiki','e-prep':'Kalmomin matsayi da haɗi','e-agree':'Daidaiton suna da aiki','e-sentence':'Jimloli da sassan jimla','e-punct':'Alamomin rubutu','e-compr':'Fahimtar abin da aka karanta','e-summary':'Rubuta taƙaitaccen bayani','e-figs':'Salon magana da karin magana','e-essay':'Rubutun muƙala da wasiƙa','e-oral':'Sauti, ƙarfafawa da Turanci na baki',
};

/** Hausa instructional framing used where the supplied archive did not include authored lesson prose. */
export function localizeConcept<T extends LearningConcept>(concept: T): T {
  if (normalizeLocale(S.lang || 'en') !== 'ha') return concept;
  const name = NAMES[concept.id] ?? concept.name;
  return {
    ...concept,
    name,
    idea: `A wannan darasi za ka fahimci ${name}. Ka bi bayani a hankali, ka lura da kalmomi da alamomin lissafi masu muhimmanci.`,
    example: `Yi amfani da misalin da ke cikin tambayoyin atisaye domin ka tabbatar da yadda ake amfani da ${name}.`,
  };
}

export const subjectName = (subject: string): string => normalizeLocale(S.lang || 'en') === 'ha'
  ? ({ Mathematics: 'Lissafi', Physics: 'Kimiyyar lissafi', English: 'Turanci', 'General Knowledge': 'Ilimin gama gari' }[subject] ?? subject)
  : subject;

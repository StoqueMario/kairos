// A carta do onboarding. Para uma data especial (dia dos namorados, aniversário…):
// troque o texto E a `versao`. Versão nova = ela vê o onboarding de novo ao abrir o site.
export const CARTA = {
  versao: '2026-12-inicial',
  ocasiao: 'feliz 1 ano de namoro',            // frase pequena no topo da página da carta
  titulo: '1 ano de namoro',                    // aparece no topo da carta aberta
  presente: 'Meu presente de 1 ano de namoro pra você:\num cantinho só nosso.',
  saudacao: 'Minha querida Yasmin,',
  paragrafos: [
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam porttitor magna eu ante sollicitudin vulputate. Cras dictum arcu non nisi lacinia, tristique semper tortor finibus.',
    'Donec finibus, mi sed finibus eleifend, lectus magna sodales ligula, a congue ligula lectus a nunc. In a pretium purus. Sed molestie ligula eget sem luctus, sed porta est molestie.',
    'Curabitur imperdiet, urna eget vestibulum maximus, justo purus aliquet magna, nec dictum mi diam in augue. Vivamus non sem et diam laoreet hendrerit id vitae leo.',
    'Quisque et purus vel sapien commodo sodales a eget eros. Duis consequat metus nibh, in tincidunt dui dictum non. Mauris feugiat ante nec tellus accumsan pulvinar.',
  ],
  assinatura: 'K.',
}

export const onboardingVisto = () => localStorage.getItem('kairos_onboarding_visto') === CARTA.versao
export const marcarOnboardingVisto = () => localStorage.setItem('kairos_onboarding_visto', CARTA.versao)

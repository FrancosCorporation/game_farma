/**
 * Só inicia o atendimento com o avatar do próprio caso montado.
 * Resolve `false` quando ele não carrega; `onFailure` recebe as opções para
 * tentar de novo. Elas saem sem `transitionOwned`: a trava daquela transição já
 * foi liberada, então a nova tentativa precisa adquirir a sua.
 */
export async function startCaseWithAvatar({ caseDef, opts, mountCaseAvatar, begin, onFailure }) {
  try {
    await mountCaseAvatar(caseDef);
  } catch (error) {
    onFailure(error, { ...opts, transitionOwned: false });
    return false;
  }
  return begin(caseDef, opts);
}

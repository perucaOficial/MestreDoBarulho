import './style.css'
import { supabase } from './supabase.js'

const app = document.querySelector('#app')


function mostrarAutenticacao(modo = 'login') {
  const cadastro = modo === 'cadastro'

  app.innerHTML = `
    <main class="creation-page">
      <header class="topbar">
        <div class="brand">
          <span class="brand-icon">♫</span>
          <span>MESTRE DO BARULHO</span>
        </div>
        <span class="status">CONTA DO MESTRE</span>
      </header>

      <section class="creation-content">
        <button class="back-button" id="back-home">
          <span>←</span> VOLTAR
        </button>

        <div class="eyebrow">
          <span class="eyebrow-line"></span>
          ACESSO DO MESTRE
        </div>

        <h1>${cadastro ? 'Criar <span>conta.</span>' : 'Bem-<span>vindo.</span>'}</h1>

        <p class="creation-description">
          ${cadastro
            ? 'Crie sua conta para organizar e controlar suas salas.'
            : 'Entre na sua conta para acessar suas salas.'}
        </p>

        <form class="creation-card" id="auth-form">
          <label for="auth-email">E-MAIL</label>
          <input
            id="auth-email"
            type="email"
            placeholder="seu@email.com"
            autocomplete="email"
            required
          >

          <label for="auth-password">SENHA</label>
          <input
            id="auth-password"
            type="password"
            placeholder="Mínimo de 6 caracteres"
            minlength="6"
            autocomplete="${cadastro ? 'new-password' : 'current-password'}"
            required
          >

          <button class="button button-primary create-submit" type="submit" id="auth-submit">
            ${cadastro ? 'CRIAR CONTA' : 'ENTRAR'} <span>→</span>
          </button>

          <p class="form-feedback" id="auth-feedback" aria-live="polite"></p>

          <button class="button button-secondary create-submit" type="button" id="auth-switch">
            ${cadastro ? 'JÁ TENHO CONTA — ENTRAR' : 'CRIAR UMA CONTA'}
          </button>
        </form>
      </section>

      <footer class="footer">
        <span>MESTRE DO BARULHO</span>
        <span>CRIE. CONECTE. NARRE.</span>
      </footer>
    </main>
  `

  document.querySelector('#back-home').addEventListener('click', mostrarInicio)

  document.querySelector('#auth-switch').addEventListener('click', () => {
    mostrarAutenticacao(cadastro ? 'login' : 'cadastro')
  })

  document.querySelector('#auth-form').addEventListener('submit', async event => {
    event.preventDefault()

    const email = document.querySelector('#auth-email').value.trim()
    const senha = document.querySelector('#auth-password').value
    const feedback = document.querySelector('#auth-feedback')
    const botao = document.querySelector('#auth-submit')

    botao.disabled = true
    feedback.textContent = cadastro ? 'Criando sua conta...' : 'Entrando...'

    try {
      const resultado = cadastro
        ? await supabase.auth.signUp({ email, password: senha })
        : await supabase.auth.signInWithPassword({ email, password: senha })

      if (resultado.error) throw resultado.error

      if (cadastro && !resultado.data.session) {
        feedback.textContent = 'Conta criada! Confira seu e-mail para confirmar o cadastro.'
        botao.disabled = false
        return
      }

      feedback.textContent = 'Autenticação realizada com sucesso!'
      mostrarInicio()
    } catch (error) {
      console.error('Erro na autenticação:', error)
      feedback.textContent = error.message || 'Não foi possível realizar a autenticação.'
      botao.disabled = false
    }
  })
}

function mostrarInicio() {
  app.innerHTML = `
    <main class="home">
      <header class="topbar">
        <div class="brand">
          <span class="brand-icon">♫</span>
          <span>MESTRE DO BARULHO</span>
        </div>
        <span class="status">SOM PARA SUAS AVENTURAS</span>
      </header>

      <section class="hero">
        <div class="hero-content">
          <div class="eyebrow">
            <span class="eyebrow-line"></span>
            SUA MESA DE RPG, SEU SOM
          </div>

          <h1>Mestre do<br><span>Barulho.</span></h1>

          <p class="description">
            Controle músicas e efeitos sonoros das suas sessões de RPG.
            Crie uma sala, convide seus jogadores e transforme cada aventura
            em uma experiência sonora.
          </p>

          <div class="actions">
            <button class="button button-primary" id="create-room">
              <span>+</span> CRIAR SALA
            </button>

            <button class="button button-secondary" id="join-room">
              ENTRAR EM SALA <span>→</span>
            </button>

            <button class="button button-secondary" id="my-rooms">
              MINHAS SALAS
            </button>

            <button class="button button-secondary" id="my-library">
              MINHA BIBLIOTECA
            </button>
          </div>
        </div>

        <div class="sound-decoration" aria-hidden="true">
          <div class="sound-circle circle-one"></div>
          <div class="sound-circle circle-two"></div>
          <div class="sound-circle circle-three"></div>
          <div class="sound-symbol">♫</div>
          <div class="sound-label">SOUND SYSTEM</div>
        </div>
      </section>

      <footer class="footer">
        <span>MESTRE DO BARULHO</span>
        <span>CRIE. CONECTE. NARRE.</span>
          <span>Criador: Mestre Peruca</span>
      </footer>
    </main>
  `

  document.querySelector('#create-room').addEventListener('click', async () => {
    const { data, error } = await supabase.auth.getSession()

    if (error) {
      console.error('Erro ao verificar login:', error)
      mostrarAutenticacao('login')
      return
    }

    if (!data.session) {
      mostrarAutenticacao('login')
      return
    }

    mostrarCriacao()
  })

  document.querySelector('#join-room').addEventListener('click', mostrarEntrada)

  document.querySelector('#my-rooms').addEventListener('click', async () => {
    const { data, error } = await supabase.auth.getSession()

    if (error) {
      console.error('Erro ao verificar login:', error)
      mostrarAutenticacao('login')
      return
    }

    if (!data.session) {
      mostrarAutenticacao('login')
      return
    }

    mostrarMinhasSalas()
  })

  document.querySelector('#my-library').addEventListener('click', async () => {
    const { data, error } = await supabase.auth.getSession()

    if (error || !data.session) {
      mostrarAutenticacao('login')
      return
    }

    mostrarBiblioteca()
  })
}

async function mostrarBiblioteca() {
  const { data: usuarioData, error: usuarioErro } = await supabase.auth.getUser()

  if (usuarioErro || !usuarioData.user) {
    mostrarAutenticacao('login')
    return
  }

  const usuario = usuarioData.user

  app.innerHTML = `
    <main class="creation-page">
      <header class="topbar">
        <div class="brand">
          <span class="brand-icon">♫</span>
          <span>MESTRE DO BARULHO</span>
        </div>
        <span class="status">BIBLIOTECA DE ÁUDIO</span>
      </header>

      <section class="creation-content">
        <div class="eyebrow">
          <span class="eyebrow-line"></span>
          SUA COLEÇÃO DE ÁUDIO
        </div>

        <h1>Minha <span>biblioteca.</span></h1>

        <p class="creation-description">
          Organize suas músicas e efeitos sonoros para utilizar
          em qualquer uma das suas salas.
        </p>

        <div class="creation-card">
          <nav class="room-tabs" role="tablist" aria-label="Categorias da biblioteca">
            <button class="room-tab active" type="button"
              data-library-tab="music" aria-selected="true">MÚSICAS</button>
            <button class="room-tab" type="button"
              data-library-tab="effects" aria-selected="false">EFEITOS SONOROS</button>
          </nav>




          <section class="library-room-control" id="library-room-control">
            <div class="room-panel-heading">CONTROLE DA SALA</div>
            <div class="library-room-connection">
              <select id="library-room-select" class="library-playlist-select">
                <option value="">Carregando salas...</option>
              </select>
              <button class="button button-primary" id="library-room-connect" type="button">
                CONECTAR À SALA
              </button>
            </div>
            <div id="library-room-status" class="form-feedback" aria-live="polite">
              Nenhuma sala conectada.
            </div>

          </section>

          <section class="room-tab-panel" id="library-tab-music">
<section class="library-player now-playing" id="library-player">
  <div class="now-playing-top">
    <span class="library-player-label">NOW PLAYING</span>
    <span class="now-playing-live">PLAYER DA MESA</span>
  </div>

  <div class="now-playing-main">
    <div class="now-playing-cover">
      <span>MB</span>
      <div class="now-playing-disc"></div>
    </div>

    <div class="now-playing-info">
      <span class="now-playing-caption">TOCANDO AGORA</span>
      <strong id="library-player-title">Nenhuma música selecionada</strong>
      <span class="now-playing-subtitle">MESTRE DO BARULHO</span>
    </div>
  </div>

  <audio id="library-audio" preload="none"></audio>

  <div class="now-playing-timeline">
    <span id="library-current-time">0:00</span>
    <input id="library-progress" type="range" min="0" max="1000" value="0" disabled>
    <span id="library-duration">0:00</span>
  </div>

  <div class="now-playing-controls">
    <button class="now-playing-play" id="library-play-pause" type="button" disabled>
      <span class="now-playing-play-icon">▶</span>
      <span class="now-playing-play-text">REPRODUZIR</span>
    </button>

    <button class="now-playing-next" id="library-next" type="button" disabled>
      AVANÇAR <span>▶▶</span>
    </button>
    <button class="button button-secondary" id="library-repeat" type="button" title="Alternar modo de repetição">
      REPETIÇÃO: DESLIGADA
    </button>
  </div>

  <div id="direct-player-controls" hidden>
    <div class="now-playing-controls">
      <button class="button button-secondary" id="direct-play-pause" type="button">PAUSAR</button>
      <button class="button button-primary" id="direct-return-queue" type="button">VOLTAR À FILA</button>
    </div>
    <span id="direct-player-status">REPRODUÇÃO DIRETA</span>
  </div>

  <div class="library-player-volume now-playing-volume">
    <label for="library-preview-volume">VOLUME LOCAL</label>
    <input id="library-preview-volume" type="range" min="0" max="100" value="70">
    <span id="library-preview-volume-value">70%</span>
  </div>
</section>

            <div class="room-panel-heading">FILA DE MÚSICAS DA MESA</div>
            <div id="library-music-queue">
              <div class="room-panel-empty">Nenhuma música enviada à mesa.</div>
            </div>

            <div class="room-panel-heading">MINHAS MÚSICAS</div>
            <input type="search" class="library-search"
              data-library-search="music"
              placeholder="Pesquisar músicas e playlists..."
              aria-label="Pesquisar músicas e playlists">
            <button class="button button-primary" type="button"
              data-create-playlist="music">+ CRIAR PLAYLIST</button>

            <div class="library-upload">
              <label for="library-file-music">ADICIONAR MÚSICAS</label>
              <select id="library-playlist-music" class="library-playlist-select">
                <option value="">Sem playlist (áudio avulso)</option>
              </select>
              <input id="library-file-music" type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm" multiple hidden>
              <button class="button button-secondary" type="button"
                data-select-files="music">SELECIONAR ARQUIVOS</button>
              <input id="library-folder-music" type="file"
                webkitdirectory directory multiple hidden>
              <button class="button button-secondary" type="button"
                data-select-folder="music">IMPORTAR PASTA DE MÚSICAS</button>
            </div>

            <div id="library-playlists-music"></div>
            <div id="library-tracks-music"></div>
          </section>

          <section class="room-tab-panel" id="library-tab-effects" hidden>
<div class="room-panel-heading">EFEITOS SONOROS EM REPRODUÇÃO</div>
<div id="library-effects-playing"></div>
<div id="library-room-queue"></div>

            <div class="room-panel-heading">MEUS EFEITOS SONOROS</div>
            <input type="search" class="library-search"
              data-library-search="effects"
              placeholder="Pesquisar efeitos e playlists..."
              aria-label="Pesquisar efeitos e playlists">
            <button class="button button-primary" type="button"
              data-create-playlist="effects">+ CRIAR PLAYLIST</button>

            <div class="library-upload">
              <label for="library-file-effects">ADICIONAR EFEITOS SONOROS</label>
              <select id="library-playlist-effects" class="library-playlist-select">
                <option value="">Sem playlist (áudio avulso)</option>
              </select>
              <input id="library-file-effects" type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm" multiple hidden>
              <button class="button button-secondary" type="button"
                data-select-files="effects">SELECIONAR ARQUIVOS</button>
              <input id="library-folder-effects" type="file"
                webkitdirectory directory multiple hidden>
              <button class="button button-secondary" type="button"
                data-select-folder="effects">IMPORTAR PASTA DE EFEITOS</button>
            </div>

            <div id="library-playlists-effects"></div>
            <div id="library-tracks-effects"></div>
          </section>

          <p id="library-feedback" class="form-feedback" aria-live="polite"></p>

          <button class="button button-secondary create-submit"
            id="back-library" type="button">VOLTAR AO INÍCIO</button>
        </div>
      </section>

      <footer class="footer">
        <span>MESTRE DO BARULHO</span>
        <span>CRIE. CONECTE. NARRE.</span>
      </footer>
    </main>
  `

  const seletorSala = document.querySelector('#library-room-select')
  const botaoConectarSala = document.querySelector('#library-room-connect')
  const statusSala = document.querySelector('#library-room-status')
  const areaFilaSala = document.querySelector('#library-room-queue')
  const chaveSalaSelecionada = `mestre_barulho_library_room_${usuario.id}`
  let salaSelecionadaNaBiblioteca = null
let renovacaoUrlsInterval = null
let renovacaoUrlsEmAndamento = false
let versaoRenovacaoUrls = 0

async function renovarUrlsDaSala() {
  if (!salaSelecionadaNaBiblioteca || renovacaoUrlsEmAndamento) return

  renovacaoUrlsEmAndamento = true
  const salaDaOperacao = salaSelecionadaNaBiblioteca
  const versaoDaOperacao = versaoRenovacaoUrls
  try {
    const roomId = salaDaOperacao.room_id

    const { data, error } = await supabase.rpc('get_room_audio_state', {
      p_room_id: roomId,
      p_participant_id: null,
      p_session_token: null
    })

    if (error) throw error
    if (versaoDaOperacao !== versaoRenovacaoUrls || salaSelecionadaNaBiblioteca !== salaDaOperacao) return
    if (!data || data.room_status === 'closed') return

    const limite = Date.now() + 15 * 60 * 1000
    const atualizacoes = []
    const processados = new Set()

    async function prepararAtualizacao(trackId, expiracaoAtual) {
      if (!trackId || processados.has(trackId)) return

      if (
        expiracaoAtual &&
        new Date(expiracaoAtual).getTime() > limite
      ) return

      const faixa = faixas.find(item => item.id === trackId)

      if (!faixa || faixa.source_type !== 'file' || !faixa.storage_path) {
        return
      }

      let link

      try {
        const resultado = await supabase.storage
          .from('audio-library')
          .createSignedUrl(faixa.storage_path, 3600)

        if (resultado.error) throw resultado.error
        if (!resultado.data?.signedUrl) {
          throw new Error('Link temporário não retornado.')
        }

        link = resultado.data
      } catch (error) {
        console.error(
          'Falha ao renovar URL da faixa:',
          faixa.title || trackId,
          error
        )
        return
      }

      processados.add(trackId)

      atualizacoes.push({
        track_id: trackId,
        signed_url: link.signedUrl,
        url_expires_at: new Date(Date.now() + 3600 * 1000).toISOString()
      })
    }
    for (const item of data.queue || []) {
      await prepararAtualizacao(item.track_id, item.url_expires_at)
    }

    const { data: direto, error: erroDireto } = await supabase.rpc(
      'get_room_direct_playback',
      {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      }
    )

    if (erroDireto) throw erroDireto
    if (versaoDaOperacao !== versaoRenovacaoUrls || salaSelecionadaNaBiblioteca !== salaDaOperacao) return
    if (direto?.track_id) {
      await prepararAtualizacao(direto.track_id, direto.url_expires_at)
    }

    if (!atualizacoes.length) return
    if (versaoDaOperacao !== versaoRenovacaoUrls || salaSelecionadaNaBiblioteca !== salaDaOperacao) return
    const { error: erroAtualizacao } = await supabase.rpc(
      'refresh_room_audio_urls',
      {
        p_room_id: roomId,
        p_updates: atualizacoes
      }
    )

    if (erroAtualizacao) throw erroAtualizacao
    if (versaoDaOperacao !== versaoRenovacaoUrls || salaSelecionadaNaBiblioteca !== salaDaOperacao) return
    // Preserva a reprodução direta do mestre.
    const atualizacaoDireta = atualizacoes.find(
      item => item.track_id === direto?.track_id
    )

    if (atualizacaoDireta && reproducaoDiretaAtiva) {
      const posicao = playerDireto.currentTime
      const estavaTocando = !playerDireto.paused

      playerDireto.pause()
      playerDireto.src = atualizacaoDireta.signed_url
      playerDireto.load()

      if (playerDireto.readyState < 1) {
        await new Promise((resolve, reject) => {
          playerDireto.addEventListener('loadedmetadata', resolve, { once: true })
          playerDireto.addEventListener('error', () => {
            reject(new Error('Falha ao recarregar a reprodução direta.'))
          }, { once: true })
        })
      }

      playerDireto.currentTime = Math.min(
        posicao,
        Math.max(0, playerDireto.duration - 0.1)
      )

      if (estavaTocando) await playerDireto.play()
    }

    // Atualiza música e efeitos usando os estados atuais do banco.
    try {
      if (
        versaoDaOperacao === versaoRenovacaoUrls &&
        salaSelecionadaNaBiblioteca === salaDaOperacao
      ) {
        await carregarFilaDaSala()
      }
    } catch (error) {
      console.error(
        'URLs renovadas, mas falhou a atualização dos players:',
        error
      )
    }

    console.info('Links temporários da sala renovados.')
  } catch (error) {
    console.error('Erro ao renovar links da sala:', error)
  } finally {
    renovacaoUrlsEmAndamento = false
  }
}

function iniciarRenovacaoUrlsDaSala() {
  pararRenovacaoUrlsDaSala()
  renovarUrlsDaSala()
  renovacaoUrlsInterval = setInterval(
    renovarUrlsDaSala,
    5 * 60 * 1000
  )
}

function pararRenovacaoUrlsDaSala() {
  versaoRenovacaoUrls++
  if (renovacaoUrlsInterval) clearInterval(renovacaoUrlsInterval)
  renovacaoUrlsInterval = null
}

  async function carregarSalasParaBiblioteca() {
    seletorSala.innerHTML = '<option value="">Carregando salas...</option>'
    botaoConectarSala.disabled = true

    try {
      const { data, error } = await supabase.rpc('get_my_rooms')
      if (error) throw error

      const salasDisponiveis = (data || []).filter(sala => sala.status !== 'closed')
      seletorSala.innerHTML = ''

      if (salasDisponiveis.length === 0) {
        seletorSala.innerHTML = '<option value="">Nenhuma sala disponível</option>'
        statusSala.textContent = 'Abra uma sala ativa em MINHAS SALAS para controlá-la aqui.'
        return
      }

      seletorSala.add(new Option('Selecione uma sala...', ''))

      salasDisponiveis.forEach(sala => {
        const nome = sala.name
        seletorSala.add(new Option(nome, sala.room_id))
      })

      const salaSalva = localStorage.getItem(chaveSalaSelecionada)
      if (salaSalva && salasDisponiveis.some(sala => sala.room_id === salaSalva)) {
        seletorSala.value = salaSalva
      }

      statusSala.textContent = 'Selecione uma sala para conectar à biblioteca.'
      botaoConectarSala.disabled = false
    } catch (error) {
      console.error('Erro ao carregar salas da biblioteca:', error)
      seletorSala.innerHTML = '<option value="">Erro ao carregar salas</option>'
      statusSala.textContent = 'Não foi possível carregar suas salas: ' + error.message
    }
  }

  botaoConectarSala.addEventListener('click', async () => {
    const roomId = seletorSala.value

    if (!roomId) {
      statusSala.textContent = 'Selecione uma sala ativa primeiro.'
      return
    }

    const nomeSala = seletorSala.selectedOptions[0]?.textContent || 'Sala'
    botaoConectarSala.disabled = true
    statusSala.textContent = 'Conectando à sala...'

    try {
      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      })

      if (error) throw error
      if (!data || data.room_status === 'closed') {
        throw new Error('Não foi possível acessar esta sala.')
      }

      pararRenovacaoUrlsDaSala()
      salaSelecionadaNaBiblioteca = { room_id: roomId, name: nomeSala }
      salaSelecionadaNaBiblioteca.status = data.room_status
      localStorage.setItem(chaveSalaSelecionada, roomId)
      statusSala.textContent = `Conectado à sala: ${nomeSala}`
      await carregarFilaDaSala()
      iniciarRenovacaoUrlsDaSala()
      botaoConectarSala.textContent = 'SALA CONECTADA'
    } catch (error) {
      console.error('Erro ao conectar sala à biblioteca:', error)
      pararRenovacaoUrlsDaSala()
      salaSelecionadaNaBiblioteca = null
      localStorage.removeItem(chaveSalaSelecionada)
      statusSala.textContent = 'Não foi possível conectar: ' + error.message
      areaFilaSala.textContent = ''
      botaoConectarSala.textContent = 'CONECTAR À SALA'
    } finally {
      botaoConectarSala.disabled = false
    }
  })

  carregarSalasParaBiblioteca()

  const feedback = document.querySelector('#library-feedback')
  const abas = document.querySelectorAll('[data-library-tab]')
  const paineis = {
    music: document.querySelector('#library-tab-music'),
    effects: document.querySelector('#library-tab-effects')
  }

  abas.forEach(aba => {
    aba.addEventListener('click', () => {
      const selecionada = aba.dataset.libraryTab

      abas.forEach(item => {
        const ativa = item.dataset.libraryTab === selecionada
        item.classList.toggle('active', ativa)
        item.setAttribute('aria-selected', String(ativa))
      })

      Object.entries(paineis).forEach(([nome, painel]) => {
        painel.hidden = nome !== selecionada
      })
    })
  })

  document.querySelector('#back-library').addEventListener('click', mostrarInicio)

  let playlists = []
  let faixas = []

  // Áudio independente usado somente para testar arquivos da biblioteca.
  const audioPlayer = new Audio()

  // O elemento de áudio visível agora é o player oficial da mesa.
  const playerOficial = document.querySelector('#library-audio')
  const playerDireto = new Audio()
  let reproducaoDiretaAtiva = false
  const playerTitle = document.querySelector('#library-player-title')
  const playPauseButton = document.querySelector('#library-play-pause')
  const nextButton = document.querySelector('#library-next')
  const repeatButton = document.querySelector('#library-repeat')
  let modoRepeticao = 'off'
  const progressSlider = document.querySelector('#library-progress')
  const currentTimeLabel = document.querySelector('#library-current-time')
  const durationLabel = document.querySelector('#library-duration')
  const areaFilaMusicas = document.querySelector('#library-music-queue')
  const previewVolume = document.querySelector('#library-preview-volume')
  const previewVolumeValue = document.querySelector('#library-preview-volume-value')
  let faixaEmReproducao = null

  function formatarTempo(segundos) {
    if (!Number.isFinite(segundos) || segundos < 0) return '0:00'
    return Math.floor(segundos / 60) + ':' + String(Math.floor(segundos % 60)).padStart(2, '0')
  }

  function atualizarBotoesFaixas() {
    document.querySelectorAll('[data-play-track]').forEach(botao => {
      const ativo = botao.dataset.playTrack === faixaEmReproducao
      botao.textContent = ativo && !audioPlayer.paused ? 'PAUSAR' : 'REPRODUZIR'
    })
  }

  function atualizarEstadoPlayer() {
    const tocando = !playerOficial.paused
    const icone = playPauseButton.querySelector('.now-playing-play-icon')
    const texto = playPauseButton.querySelector('.now-playing-play-text')

    if (icone) icone.textContent = tocando ? 'Ⅱ' : '▶'
    if (texto) texto.textContent = tocando ? 'PAUSAR' : 'REPRODUZIR'
    playPauseButton.setAttribute('aria-label', tocando ? 'Pausar música' : 'Reproduzir música')
  }

  // Testes da biblioteca começam sempre em volume baixo.
  audioPlayer.volume = 0.15

  // Este controle altera somente o volume local da música oficial.
  playerOficial.volume = Number(previewVolume.value) / 100

  previewVolume.addEventListener('input', () => {
    const volume = Number(previewVolume.value) / 100
    playerOficial.volume = volume
    playerDireto.volume = volume
    previewVolumeValue.textContent = previewVolume.value + '%'
  })

  const controlesDiretos = document.querySelector('#direct-player-controls')
  const botaoPausarDireto = document.querySelector('#direct-play-pause')
  const botaoVoltarFila = document.querySelector('#direct-return-queue')
  const statusDireto = document.querySelector('#direct-player-status')

  async function iniciarDireto(sala, faixa) {
    const { data, error } = await supabase.storage
      .from('audio-library')
      .createSignedUrl(faixa.storage_path, 3600)
    if (error) throw error
    if (!data?.signedUrl) throw new Error('Link do áudio não foi gerado.')

    const expiracao = new Date(Date.now() + 3600 * 1000).toISOString()
    const { error: rpcError } = await supabase.rpc('set_room_direct_playback', {
      p_room_id: sala.room_id,
      p_action: 'play',
      p_track_id: faixa.id,
      p_signed_url: data.signedUrl,
      p_url_expires_at: expiracao,
      p_position_ms: 0
    })
    if (rpcError) throw rpcError

    playerOficial.pause()
    playerDireto.pause()
    playerDireto.src = data.signedUrl
    playerDireto.volume = Number(previewVolume.value) / 100
    await playerDireto.play()

    salaSelecionadaNaBiblioteca = sala
    localStorage.setItem(chaveSalaSelecionada, sala.room_id)
    reproducaoDiretaAtiva = true
    playerTitle.textContent = faixa.title
    controlesDiretos.hidden = false
    statusDireto.textContent = 'TOCANDO DIRETAMENTE PARA A MESA'
    botaoPausarDireto.textContent = 'PAUSAR'
    progressSlider.disabled = true
    statusSala.textContent = 'Reprodução direta iniciada na sala "' + sala.name + '".'
  }

  botaoPausarDireto.addEventListener('click', async () => {
    if (!reproducaoDiretaAtiva || !salaSelecionadaNaBiblioteca) return
    try {
      if (playerDireto.paused) {
        const { error } = await supabase.rpc('resume_room_direct_playback', {
          p_room_id: salaSelecionadaNaBiblioteca.room_id
        })
        if (error) throw error
        await playerDireto.play()
        botaoPausarDireto.textContent = 'PAUSAR'
        statusDireto.textContent = 'TOCANDO DIRETAMENTE PARA A MESA'
      } else {
        const { error } = await supabase.rpc('set_room_direct_playback', {
          p_room_id: salaSelecionadaNaBiblioteca.room_id,
          p_action: 'pause',
          p_position_ms: Math.floor(playerDireto.currentTime * 1000)
        })
        if (error) throw error
        playerDireto.pause()
        botaoPausarDireto.textContent = 'RETOMAR'
        statusDireto.textContent = 'REPRODUÇÃO DIRETA PAUSADA'
      }
    } catch (error) {
      statusSala.textContent = 'Erro: ' + error.message
    }
  })

  botaoVoltarFila.addEventListener('click', async () => {
    if (!salaSelecionadaNaBiblioteca) return
    try {
      const { error } = await supabase.rpc('set_room_direct_playback', {
        p_room_id: salaSelecionadaNaBiblioteca.room_id,
        p_action: 'return'
      })
      if (error) throw error

      playerDireto.pause()
      playerDireto.removeAttribute('src')
      playerDireto.load()
      reproducaoDiretaAtiva = false
      controlesDiretos.hidden = true
      progressSlider.disabled = false
      await carregarFilaDaSala()
      statusSala.textContent = 'Retornando à fila musical.'

      const { data: estadoDepois, error: erroConsulta } = await supabase.rpc('get_room_direct_playback', {
        p_room_id: salaSelecionadaNaBiblioteca.room_id,
        p_participant_id: null,
        p_session_token: null
      })

      if (erroConsulta) throw erroConsulta

      statusSala.textContent = estadoDepois?.track_id
        ? 'DIAGNÓSTICO: registro direto ainda existe no banco.'
        : 'DIAGNÓSTICO: registro direto apagado com sucesso.'
    } catch (error) {
      statusSala.textContent = 'Erro ao voltar à fila: ' + error.message
    }
  })

  playerDireto.addEventListener('ended', async () => {
    if (!reproducaoDiretaAtiva || !salaSelecionadaNaBiblioteca) return
    try {
      const { error } = await supabase.rpc('set_room_direct_playback', {
        p_room_id: salaSelecionadaNaBiblioteca.room_id,
        p_action: 'pause',
        p_position_ms: Math.floor(playerDireto.currentTime * 1000)
      })
      if (error) throw error
      botaoPausarDireto.textContent = 'RETOMAR'
      statusDireto.textContent = 'FAIXA DIRETA FINALIZADA'
    } catch (error) {
      console.error('Erro ao finalizar faixa direta:', error)
    }
  })

  async function alterarPlaybackMusica(acao) {
    if (!salaSelecionadaNaBiblioteca) return

    try {
      const roomId = salaSelecionadaNaBiblioteca.room_id
      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      })
      if (error) throw error
      if (!data || data.room_status === 'closed') {
        throw new Error('A sala foi encerrada.')
      }

      const fila = (data.queue || [])
        .filter(item => item.category === 'music')
        .sort((a, b) => Number(a.position) - Number(b.position))

      const canal = (data.channels || []).find(c => c.category === 'music')
      let itemId = canal?.current_item_id || null
      let reproduzir = Boolean(canal?.is_playing)
      let posicao = Number(canal?.position_ms || 0)

      if (acao === 'next' || acao === 'ended') {
        const indice = fila.findIndex(item => item.id === itemId)
        let proxima = null

        if (acao === 'ended' && modoRepeticao === 'track') {
          proxima = fila.find(item => item.id === itemId)
        } else {
          proxima = fila[indice + 1]
        }

        if (!proxima && acao === 'ended' && modoRepeticao === 'queue' && fila.length) {
          proxima = fila[0]
        }

        if (!proxima) {
          if (acao === 'ended' && itemId) {
            const { error: pararErro } = await supabase.rpc('set_room_audio_playback', {
              p_room_id: roomId,
              p_category: 'music',
              p_item_id: itemId,
              p_is_playing: false,
              p_position_ms: 0
            })
            if (pararErro) throw pararErro
            await carregarFilaDaSala()
            statusSala.textContent = 'Fila finalizada. Reprodução parada.'
          } else {
            statusSala.textContent = 'Não há próxima música na fila.'
          }
          return
        }

        itemId = proxima.id
        reproduzir = true
        posicao = 0
      } else {
        if (!itemId && fila.length) {
          itemId = fila[0].id
          posicao = 0
        }
        if (!itemId) {
          statusSala.textContent = 'Adicione uma música à fila primeiro.'
          return
        }

        reproduzir = acao === 'play'
        if (!reproduzir && !playerOficial.paused) {
          posicao = Math.floor(playerOficial.currentTime * 1000)
        } else if (reproduzir && !playerOficial.paused) {
          posicao = Math.floor(playerOficial.currentTime * 1000)
        }
      }

      const { error: playbackError } = await supabase.rpc('set_room_audio_playback', {
        p_room_id: roomId,
        p_category: 'music',
        p_item_id: itemId,
        p_is_playing: reproduzir,
        p_position_ms: posicao
      })
      if (playbackError) throw playbackError

      await carregarFilaDaSala()
    } catch (error) {
      console.error('Erro ao controlar música da sala:', error)
      statusSala.textContent = 'Não foi possível controlar a música: ' + error.message
    }
  }

  playPauseButton.addEventListener('click', () => {
    if (reproducaoDiretaAtiva) {
      botaoPausarDireto.click()
      return
    }
    alterarPlaybackMusica(playerOficial.paused ? 'play' : 'pause')
  })

  nextButton.addEventListener('click', () => {
    alterarPlaybackMusica('next')
  })

  repeatButton.addEventListener('click', () => {
    const modos = [
      { id: 'off', texto: 'REPETIÇÃO: DESLIGADA' },
      { id: 'queue', texto: 'REPETIR: FILA' },
      { id: 'track', texto: 'REPETIR: FAIXA' }
    ]

    const indice = modos.findIndex(modo => modo.id === modoRepeticao)
    const proximo = modos[(indice + 1) % modos.length]
    modoRepeticao = proximo.id
    repeatButton.textContent = proximo.texto
    repeatButton.title = proximo.texto
  })



    function obterPlayerDeProgresso() {
    return reproducaoDiretaAtiva ? playerDireto : playerOficial
  }

  progressSlider.addEventListener('input', () => {
    const player = obterPlayerDeProgresso()

    if (Number.isFinite(player.duration) && player.duration > 0) {
      player.currentTime =
        Number(progressSlider.value) / 1000 * player.duration
    }
  })

  progressSlider.addEventListener('change', async () => {
    if (!salaSelecionadaNaBiblioteca) return

    const player = obterPlayerDeProgresso()
    if (!player.src) return

    try {
      if (reproducaoDiretaAtiva) {
        const { error } = await supabase.rpc('set_room_direct_playback', {
          p_room_id: salaSelecionadaNaBiblioteca.room_id,
          p_action: 'seek',
          p_position_ms: Math.floor(player.currentTime * 1000)
        })

        if (error) throw error
      } else {
        const { data, error } = await supabase.rpc('get_room_audio_state', {
          p_room_id: salaSelecionadaNaBiblioteca.room_id,
          p_participant_id: null,
          p_session_token: null
        })

        if (error) throw error

        const canal = (data?.channels || []).find(c => c.category === 'music')
        if (!canal?.current_item_id) return

        const { error: playbackError } = await supabase.rpc(
          'set_room_audio_playback',
          {
            p_room_id: salaSelecionadaNaBiblioteca.room_id,
            p_category: 'music',
            p_item_id: canal.current_item_id,
            p_is_playing: !player.paused,
            p_position_ms: Math.floor(player.currentTime * 1000)
          }
        )

        if (playbackError) throw playbackError
      }
    } catch (error) {
      console.error('Erro ao atualizar minutagem da música:', error)
      statusSala.textContent =
        'Não foi possível atualizar a minutagem: ' + error.message
    }
  })

  function atualizarProgressoDoPlayer(player) {
    if (player !== obterPlayerDeProgresso()) return

    durationLabel.textContent = formatarTempo(player.duration)
    currentTimeLabel.textContent = formatarTempo(player.currentTime)

    if (Number.isFinite(player.duration) && player.duration > 0) {
      progressSlider.value = String(
        Math.round(player.currentTime / player.duration * 1000)
      )
      progressSlider.disabled = false
    }
  }

  for (const player of [playerOficial, playerDireto]) {
    player.addEventListener('loadedmetadata', () => {
      atualizarProgressoDoPlayer(player)

      if (player === obterPlayerDeProgresso()) {
        playPauseButton.disabled = false
        nextButton.disabled = false
      }
    })

    player.addEventListener('timeupdate', () => {
      atualizarProgressoDoPlayer(player)
    })
  }

  playerOficial.addEventListener('ended', async () => {
    if (reproducaoDiretaAtiva) return

    progressSlider.value = '0'
    currentTimeLabel.textContent = '0:00'
    atualizarEstadoPlayer()
    await alterarPlaybackMusica('ended')
  })

  playerOficial.addEventListener('play', atualizarEstadoPlayer)
  playerOficial.addEventListener('pause', atualizarEstadoPlayer)

  playerOficial.addEventListener('ended', async () => {
    progressSlider.value = '0'
    currentTimeLabel.textContent = '0:00'
    atualizarEstadoPlayer()

    if (!reproducaoDiretaAtiva) {
      await alterarPlaybackMusica('ended')
    }
  })

  audioPlayer.addEventListener('play', atualizarBotoesFaixas)
  audioPlayer.addEventListener('pause', atualizarBotoesFaixas)
  audioPlayer.addEventListener('ended', atualizarBotoesFaixas)

  // Teste independente: não altera nem interrompe o áudio oficial da mesa.
  for (const categoria of ['music', 'effects']) {
    document.querySelector('#library-tracks-' + categoria).addEventListener('click', async event => {
      const botao = event.target.closest('[data-play-track]')
      if (!botao) return

      const id = botao.dataset.playTrack
      const faixa = faixas.find(item => item.id === id)
      if (!faixa || faixa.source_type !== 'file') return

      if (faixaEmReproducao === id && audioPlayer.src) {
        try {
          if (audioPlayer.paused) await audioPlayer.play()
          else audioPlayer.pause()
        } catch (error) {
          feedback.textContent = 'Não foi possível continuar o teste: ' + error.message
        }
        return
      }

      botao.disabled = true
      feedback.textContent = 'Preparando teste...'
      audioPlayer.pause()
      audioPlayer.removeAttribute('src')
      audioPlayer.load()
      faixaEmReproducao = id

      try {
        const { data, error } = await supabase.storage
          .from('audio-library')
          .createSignedUrl(faixa.storage_path, 3600)

        if (error) throw error
        if (!data?.signedUrl) {
          throw new Error('Endereço de reprodução não retornado.')
        }

        audioPlayer.src = data.signedUrl
        audioPlayer.volume = 0.15
        await audioPlayer.play()
        feedback.textContent = 'Teste reproduzindo em volume baixo.'
      } catch (error) {
        console.error('Erro no teste de áudio:', error)
        feedback.textContent = 'Não foi possível testar o áudio: ' + error.message
        faixaEmReproducao = null
        atualizarBotoesFaixas()
      } finally {
        botao.disabled = false
      }
    })
  }

  document.querySelector('#back-library').addEventListener('click', () => {
    pararRenovacaoUrlsDaSala()
    audioPlayer.pause()
    audioPlayer.removeAttribute('src')
    audioPlayer.load()
  })

  const playlistsAbertas = { music: null, effects: null }

  function aplicarPesquisa(categoria) {
    const campo = document.querySelector(
      `[data-library-search="${categoria}"]`
    )
    const termo = campo.value.trim().toLocaleLowerCase()
    const painel = document.querySelector(`#library-tab-${categoria}`)

    painel.querySelectorAll('.room-participant').forEach(item => {
      item.hidden = !item.textContent.toLocaleLowerCase().includes(termo)
    })
  }

  document.querySelectorAll('[data-library-search]').forEach(campo => {
    campo.addEventListener('input', () => {
      aplicarPesquisa(campo.dataset.librarySearch)
    })
  })

  for (const categoria of ['music', 'effects']) {
    const lista = document.querySelector(`#library-playlists-${categoria}`)

    lista.addEventListener('click', async event => {
      const renomear = event.target.closest('[data-rename-playlist]')
      if (renomear) {
        const id = renomear.dataset.renamePlaylist
        const playlist = playlists.find(p => p.id === id)
        if (!playlist) return

        const resposta = window.prompt('Novo nome da playlist:', playlist.name)
        if (resposta === null) return

        const nome = resposta.trim()
        if (!nome || nome.length > 100) {
          window.alert('O nome deve ter entre 1 e 100 caracteres.')
          return
        }

        const { error } = await supabase.from('audio_playlists')
          .update({ name: nome })
          .eq('id', id)
          .eq('owner_id', usuario.id)

        if (error) {
          window.alert('Erro ao renomear: ' + error.message)
          return
        }

        await carregarBiblioteca()
        return
      }

      const excluir = event.target.closest('[data-delete-playlist]')
      if (excluir) {
        const id = excluir.dataset.deletePlaylist
        const playlist = playlists.find(p => p.id === id)
        if (!playlist) return

        if (!window.confirm('Excluir "' + playlist.name + '"? As faixas serão mantidas na biblioteca.')) return

        const { error } = await supabase.from('audio_playlists')
          .delete()
          .eq('id', id)
          .eq('owner_id', usuario.id)

        if (error) {
          window.alert('Erro ao excluir: ' + error.message)
          return
        }

        if (playlistsAbertas[categoria] === id) {
          playlistsAbertas[categoria] = null
        }

        await carregarBiblioteca()
        return
      }

      const botao = event.target.closest('[data-open-playlist]')
      if (!botao) return

      const destino = botao.dataset.openPlaylist
      playlistsAbertas[categoria] = destino === '__back__' ? null : destino
      carregarBiblioteca()
    })
  }


  for (const categoria of ['music', 'effects']) {
    const listaFaixas = document.querySelector('#library-tracks-' + categoria)

    listaFaixas.addEventListener('click', async event => {
      const botao = event.target.closest('[data-delete-track]')
      if (!botao) return

      const id = botao.dataset.deleteTrack
      const faixa = faixas.find(f => f.id === id)
      if (!faixa) return

      if (!window.confirm('Remover "' + faixa.title + '" da biblioteca?')) return

      if (faixa.source_type === 'file') {
        const { error: erroStorage } = await supabase.storage
          .from('audio-library')
          .remove([faixa.storage_path])

        if (erroStorage) {
          window.alert('Erro ao remover arquivo: ' + erroStorage.message)
          return
        }
      }

      const { error } = await supabase
        .from('audio_tracks')
        .delete()
        .eq('id', id)
        .eq('owner_id', usuario.id)

      if (error) {
        window.alert('Erro ao remover faixa: ' + error.message)
        return
      }

      await carregarBiblioteca()
    })
  }

  async function carregarBiblioteca() {
    feedback.textContent = 'Carregando biblioteca...'

    const [resultadoPlaylists, resultadoFaixas] = await Promise.all([
      supabase.from('audio_playlists')
        .select('id, name, category, created_at')
        .eq('owner_id', usuario.id)
        .order('created_at', { ascending: false }),

      supabase.from('audio_tracks')
        .select('id, title, category, playlist_id, source_type, storage_path, position, created_at')
        .eq('owner_id', usuario.id)
        .order('position', { ascending: true })
        .order('created_at', { ascending: false })
    ])

    if (resultadoPlaylists.error) throw resultadoPlaylists.error
    if (resultadoFaixas.error) throw resultadoFaixas.error

    playlists = resultadoPlaylists.data || []
    faixas = resultadoFaixas.data || []

    for (const categoria of ['music', 'effects']) {
      const seletor = document.querySelector(`#library-playlist-${categoria}`)
      const selecionado = seletor.value

      seletor.innerHTML = `
        <option value="">Sem playlist (áudio avulso)</option>
        ${playlists.filter(p => p.category === categoria).map(p =>
          `<option value="${p.id}">${escaparHTML(p.name)}</option>`
        ).join('')}
      `

      if (playlists.some(p => p.id === selecionado && p.category === categoria)) {
        seletor.value = selecionado
      }

      const listaPlaylists = document.querySelector(`#library-playlists-${categoria}`)
      const listaFaixas = document.querySelector(`#library-tracks-${categoria}`)
      const daCategoria = playlists.filter(p => p.category === categoria)
      const faixasCategoria = faixas.filter(f => f.category === categoria)
      const aberta = playlistsAbertas[categoria]

      if (aberta === null) {
        listaPlaylists.innerHTML = `
          ${daCategoria.map(p => `
            <div class="room-participant library-playlist-card">
              <button class="library-playlist-open" type="button"
                data-open-playlist="${p.id}">
                <span>${escaparHTML(p.name)}</span>
                <span>ABRIR →</span>
              </button>
              <div class="library-playlist-actions">
                <button class="button button-secondary" type="button"
                  data-rename-playlist="${p.id}">RENOMEAR</button>
                <button class="button button-secondary" type="button"
                  data-delete-playlist="${p.id}">EXCLUIR</button>
              </div>
            </div>
          `).join('')}
          ${faixasCategoria.some(f => !f.playlist_id) ? `
            <button class="room-participant" type="button"
              data-open-playlist="__unassigned__">
              <span>SEM PLAYLIST</span>
              <span>ABRIR →</span>
            </button>
          ` : ''}
          ${!daCategoria.length && !faixasCategoria.some(f => !f.playlist_id)
            ? '<div class="room-panel-empty">Nenhuma playlist criada nesta categoria.</div>'
            : ''}
        `
        listaFaixas.innerHTML = ''
      } else {
        const playlistAtual = daCategoria.find(p => p.id === aberta)
        const faixasVisiveis = aberta === '__unassigned__'
          ? faixasCategoria.filter(f => !f.playlist_id)
          : faixasCategoria.filter(f => f.playlist_id === aberta)

        listaPlaylists.innerHTML = `
          <button class="button button-secondary" type="button"
            data-open-playlist="__back__">← VOLTAR ÀS PLAYLISTS</button>
          <div class="room-panel-heading">
            ${aberta === '__unassigned__' ? 'SEM PLAYLIST' : escaparHTML(playlistAtual?.name || 'PLAYLIST')}
          </div>
        `

        listaFaixas.innerHTML = faixasVisiveis.length
          ? faixasVisiveis.map(f => `
              <div class="room-participant">
                <div>
                  <strong>${escaparHTML(f.title)}</strong>
                  <div class="library-track-source">
                    ${f.source_type === 'file' ? 'ARQUIVO' : 'YOUTUBE'}
                  </div>
                </div>
                <div class="library-track-actions">
                  <span>${f.source_type === 'file' ? 'ARQUIVO' : 'YOUTUBE'}</span>
                  ${f.source_type === 'file'
                    ? '<button class="button button-secondary" type="button" data-play-track="' + f.id + '">REPRODUZIR</button><button class="button button-primary" type="button" data-add-room-track="' + f.id + '">ADICIONAR À MESA</button>'
                    : '<span>PLAYER DO YOUTUBE EM BREVE</span>'}
                  ${f.category === 'music' && f.source_type === 'file' ? '<button class="button button-primary" type="button" data-direct-track="' + f.id + '">TOCAR NA MESA</button>' : ''}

                  <button class="button button-secondary" type="button"
                    data-delete-track="${f.id}">REMOVER</button>
                </div>
              </div>
            `).join('')
          : '<div class="room-panel-empty">Esta playlist ainda não tem áudios.</div>'
      }

      aplicarPesquisa(categoria)
    }

    if (salaSelecionadaNaBiblioteca) {
      await carregarFilaDaSala()
    }

    feedback.textContent = ''
  }



  const playersDeEfeitos = new Map()

  function obterPosicaoEfeito(estado, player) {
    if (player && player.readyState >= 1 && Number.isFinite(player.currentTime)) {
      return Math.floor(player.currentTime * 1000)
    }

    let posicao = Number(estado?.position_ms || 0)
    if (estado?.is_playing && estado.started_at) {
      posicao += Math.max(0, Date.now() - new Date(estado.started_at).getTime())
    }
    return Math.floor(posicao)
  }

  function formatarTempoEfeito(ms) {
    const total = Math.floor(Math.max(0, ms) / 1000)
    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0')
  }

  async function obterPlayerEfeito(item) {
    let player = playersDeEfeitos.get(item.id)

    if (!player) {
      player = new Audio()
      player.preload = 'auto'
      player.addEventListener('ended', async () => {
        if (player.loop || !salaSelecionadaNaBiblioteca) return
        try {
          const { error } = await supabase.rpc('set_room_audio_effect_state', {
            p_room_id: salaSelecionadaNaBiblioteca.room_id,
            p_item_id: item.id,
            p_is_playing: false,
            p_position_ms: 0,
            p_volume: 100,
            p_loop_enabled: false
          })
          if (error) throw error
          await carregarFilaDaSala()
        } catch (erro) {
          console.error('Erro ao finalizar efeito:', erro)
        }
      })
      playersDeEfeitos.set(item.id, player)
    }

    if (player.src !== item.signed_url) {
      const posicaoAnterior = player.currentTime
      const estavaTocando = !player.paused

      player.pause()
      player.src = item.signed_url
      player.load()

      if (player.readyState < 1) {
        await new Promise((resolve, reject) => {
          player.addEventListener('loadedmetadata', resolve, { once: true })
          player.addEventListener('error', () => reject(
            new Error('Não foi possível carregar este efeito sonoro.')
          ), { once: true })
        })
      }

      if (Number.isFinite(player.duration) && player.duration > 0) {
        player.currentTime = Math.min(
          posicaoAnterior,
          Math.max(0, player.duration - 0.1)
        )
      }

      if (estavaTocando) await player.play()
    }

    return player
  }

  async function carregarFilaDaSala() {
    if (!salaSelecionadaNaBiblioteca) return

    const roomId = salaSelecionadaNaBiblioteca.room_id

    try {
      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      })

      if (error) throw error
      if (!data || data.room_status === 'closed') {
        throw new Error('Não foi possível carregar o estado da sala.')
      }

      const salaAtiva = data.room_status !== 'closed'
      const fila = data.queue || []
      const canalMusica = (data.channels || []).find(c => c.category === 'music')
      const itemAtual = fila.find(item =>
        item.id === canalMusica?.current_item_id && item.category === 'music'
      )

      // Sincroniza o player oficial com a música selecionada na sala.
      if (itemAtual?.signed_url) {
        const faixa = faixas.find(f => f.id === itemAtual.track_id)
        playerTitle.textContent = faixa?.title || 'Música da mesa'

        if (playerOficial.src !== itemAtual.signed_url) {
          playerOficial.pause()
          playerOficial.removeAttribute('src')
          playerOficial.load()
          playerOficial.src = itemAtual.signed_url
          playerOficial.load()

          if (playerOficial.readyState < 1) {
            await new Promise((resolve, reject) => {
              playerOficial.addEventListener('loadedmetadata', resolve, { once: true })
              playerOficial.addEventListener('error', () =>
                reject(new Error('Não foi possível carregar a música da sala.')),
              { once: true })
            })
          }
        }

        let posicaoMs = Number(canalMusica.position_ms || 0)
        if (canalMusica.is_playing && canalMusica.started_at) {
          const inicio = new Date(canalMusica.started_at).getTime()
          if (Number.isFinite(inicio)) {
            posicaoMs += Math.max(0, Date.now() - inicio)
          }
        }

        if (Number.isFinite(playerOficial.duration) && playerOficial.duration > 0) {
          const desejado = Math.min(
            posicaoMs / 1000,
            Math.max(0, playerOficial.duration - 0.1)
          )
          if (Math.abs(playerOficial.currentTime - desejado) > 1.5) {
            playerOficial.currentTime = desejado
          }
        }

        if (canalMusica.is_playing) {
          if (playerOficial.paused) {
            try { await playerOficial.play() } catch (erro) {
              console.error('Não foi possível iniciar a música:', erro)
            }
          }
        } else {
          playerOficial.pause()
        }

        playPauseButton.disabled = false
        nextButton.disabled = false
      } else {
        playerTitle.textContent = 'Nenhuma música selecionada'
        playerOficial.pause()
        playerOficial.removeAttribute('src')
        playerOficial.load()
        playPauseButton.disabled = true
        nextButton.disabled = true
        progressSlider.disabled = true
        progressSlider.value = '0'
        currentTimeLabel.textContent = '0:00'
        durationLabel.textContent = '0:00'
      }

      atualizarEstadoPlayer()

      // Renderiza a fila musical separadamente dos efeitos.
    const musicasNaFila = fila
      .filter(item => item.category === 'music')
      .sort((a, b) => Number(a.position) - Number(b.position))

    const htmlMusicas = musicasNaFila.length
      ? musicasNaFila.map((item, indice) => {
          const faixa = faixas.find(f => f.id === item.track_id)
          const titulo = faixa ? faixa.title : 'Música indisponível na biblioteca'
          const selecionada = item.id === canalMusica?.current_item_id

          return '<div class="room-music-queue-item' +
            (selecionada ? ' active' : '') +
            '" data-room-music-item="' + item.id + '">' +
            '<div><strong>' + (indice + 1) + '. ' +
            escaparHTML(titulo) + '</strong>' +
            '<div class="library-track-source">' +
            (selecionada ? 'SELECIONADA NO PLAYER' : 'NA FILA') +
            '</div></div>' +
            '<div class="room-music-queue-actions">' +
            '<button type="button" class="button button-secondary" ' +
            (salaAtiva ? '' : 'disabled') +
            ' data-select-room-music="' + item.id + '">' +
            (selecionada ? 'SELECIONADA' : 'SELECIONAR') +
            '</button>' +
            '<button type="button" class="button button-secondary" ' +
            (salaAtiva ? '' : 'disabled') +
            ' data-remove-room-music="' + item.id + '">REMOVER</button>' +
            '</div></div>'
        }).join('')
      : '<div class="room-panel-empty">Nenhuma música enviada à mesa.</div>'

    if (!areaFilaMusicas.contains(document.activeElement)) {
      areaFilaMusicas.innerHTML = htmlMusicas
    }

    // Só mantém na tela efeitos tocando ou pausados.
      const estados = data.effect_states || []
      const efeitosAtivos = fila.filter(item => item.category === 'effects')

      const htmlEfeitos = efeitosAtivos.length
        ? efeitosAtivos.map((item, indice) => {
            const faixa = faixas.find(f => f.id === item.track_id)
            const titulo = faixa ? faixa.title : 'Efeito indisponível na biblioteca'
            const estado = estados.find(s => s.queue_item_id === item.id) || {}
            const player = playersDeEfeitos.get(item.id)
            if (player) player.loop = Boolean(estado.loop_enabled)
            const posicao = obterPosicaoEfeito(estado, player)
            const duracao = player && Number.isFinite(player.duration)
              ? player.duration * 1000 : 0
            const progresso = duracao > 0
              ? Math.min(1000, Math.floor(posicao / duracao * 1000)) : 0
            const volume = Number(estado.volume ?? 100)
            const tocando = Boolean(estado.is_playing)

            return '<div class="room-effect-card" data-room-effect-id="' + item.id + '">' +
              '<div class="room-effect-heading"><div><strong>' + (indice + 1) +
              '. ' + escaparHTML(titulo) +
              '</strong><div class="library-track-source">EFEITO SONORO</div></div>' +
              '<span class="room-effect-status">' + (tocando ? 'REPRODUZINDO' : 'PAUSADO') + '</span></div>' +
              '<div class="room-effect-buttons">' +
              '<button type="button" ' + (salaAtiva ? '' : 'disabled') + ' data-room-effect-action="' + (tocando ? 'pause' : 'play') +
              '" data-effect-id="' + item.id + '">' + (tocando ? 'Pausar' : 'Reproduzir') + '</button>' +
              '<button type="button" ' + (salaAtiva ? '' : 'disabled') + ' data-room-effect-action="stop" data-effect-id="' +
              item.id + '">Parar</button>' +
              '<button type="button" class="button button-secondary" data-remove-room-effect="' + item.id + '">REMOVER DA MESA</button>' +
              '<button type="button" class="button button-secondary" ' +
              (salaAtiva ? '' : 'disabled') + ' data-room-effect-loop="' + item.id + '">' +
              (estado.loop_enabled ? 'LOOP: LIGADO' : 'LOOP: DESLIGADO') + '</button></div>' +
              '<div class="room-effect-seek"><div class="room-effect-labels"><label>POSIÇÃO</label><span>' +
              formatarTempoEfeito(posicao) + ' / ' +
              (duracao ? formatarTempoEfeito(duracao) : '--:--') +
              '</span></div><input type="range" min="0" max="1000" step="1" value="' +
              progresso + '" data-room-effect-seek="' + item.id +
              '" aria-label="Posição do efeito" ' + (salaAtiva ? '' : 'disabled') + '></div>' +
              '<div class="room-effect-volume"><div class="room-effect-labels"><label>VOLUME DO EFEITO</label>' +
              '<span data-effect-volume-value="' + item.id + '">' + volume +
              '%</span></div><input type="range" min="0" max="100" step="1" value="' +
              volume + '" data-room-effect-volume="' + item.id +
              '" aria-label="Volume do efeito" ' + (salaAtiva ? '' : 'disabled') + '></div></div>'
          }).join('')
        : '<div class="room-panel-empty">Nenhum efeito em reprodução.</div>'

      // Não recria os controles enquanto o mestre está mexendo em um slider.
      if (!areaFilaSala.contains(document.activeElement)) {
        areaFilaSala.innerHTML =
          '<div class="room-panel-heading">EFEITOS SONOROS — CONTROLES INDIVIDUAIS</div>' +
          htmlEfeitos
      }

      statusSala.textContent = 'Conectado à sala: ' + salaSelecionadaNaBiblioteca.name
    } catch (error) {
      console.error('Erro ao carregar fila da sala:', error)
      statusSala.textContent = 'Erro ao carregar fila: ' + error.message
    }
  }

    const playersDaSala = {
    music: playerOficial
  }

  async function tocarAudioDaSala(categoria, item, posicaoMs = 0) {
    const player = playersDaSala[categoria]

    if (!player || !item?.signed_url) {
      throw new Error('A faixa não possui uma URL de reprodução válida.')
    }

    if (categoria === 'music') {
      const faixaAtual = faixas.find(f => f.id === item.track_id)
      playerTitle.textContent = faixaAtual?.title || 'Música da mesa'
    }

    if (player.src !== item.signed_url) {
      player.pause()
      player.src = item.signed_url
      player.load()

      if (player.readyState < 1) {
        await new Promise((resolve, reject) => {
          player.addEventListener('loadedmetadata', resolve, { once: true })
          player.addEventListener('error', () => reject(
            new Error('Não foi possível carregar o arquivo de áudio.')
          ), { once: true })
        })
      }
    }

    if (Number.isFinite(player.duration) && player.duration > 0) {
      player.currentTime = Math.min(
        Math.max(0, posicaoMs / 1000),
        Math.max(0, player.duration - 0.1)
      )
    }

    await player.play()
  }

  areaFilaSala.addEventListener('click', async evento => {
    const botaoRemover = evento.target.closest('[data-remove-room-effect]')
    if (botaoRemover) {
      if (!salaSelecionadaNaBiblioteca) return

      const itemId = botaoRemover.dataset.removeRoomEffect
      botaoRemover.disabled = true

      try {
        const roomId = salaSelecionadaNaBiblioteca.room_id

        const { data, error } = await supabase.rpc('remove_room_audio_effect', {
          p_room_id: roomId,
          p_item_id: itemId
        })

        if (error) throw error

        const player = playersDeEfeitos.get(itemId)
        if (player) {
          player.pause()
          player.currentTime = 0
          playersDeEfeitos.delete(itemId)
        }

        statusSala.textContent = 'Efeito removido da mesa.'
        await carregarFilaDaSala()
      } catch (error) {
        console.error('Erro ao remover efeito:', error)
        statusSala.textContent = 'Erro ao remover efeito: ' + error.message
        botaoRemover.disabled = false
      }

      return
    }

    const botaoLoop = evento.target.closest('[data-room-effect-loop]')
    if (!botaoLoop || !salaSelecionadaNaBiblioteca) return

    const itemId = botaoLoop.dataset.roomEffectLoop
    botaoLoop.disabled = true

    try {
      const roomId = salaSelecionadaNaBiblioteca.room_id
      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      })
      if (error) throw error
      if (!data || data.room_status === 'closed') throw new Error('A sala foi encerrada.')

      const item = (data.queue || []).find(q => q.id === itemId && q.category === 'effects')
      if (!item) throw new Error('Efeito não encontrado.')

      const estado = (data.effect_states || []).find(s => s.queue_item_id === itemId) || {}
      const player = await obterPlayerEfeito(item)
      const volume = Number(estado.volume ?? 100)
      const posicao = obterPosicaoEfeito(estado, player)
      const loop = !Boolean(estado.loop_enabled)

      const { error: salvarErro } = await supabase.rpc('set_room_audio_effect_state', {
        p_room_id: roomId,
        p_item_id: itemId,
        p_is_playing: Boolean(estado.is_playing),
        p_position_ms: posicao,
        p_volume: volume,
        p_loop_enabled: loop
      })
      if (salvarErro) throw salvarErro

      player.loop = loop
      statusSala.textContent = loop
        ? 'Repetição ativada para este efeito.'
        : 'Repetição desativada para este efeito.'

      await carregarFilaDaSala()
    } catch (error) {
      console.error('Erro ao alterar repetição do efeito:', error)
      statusSala.textContent = 'Erro ao alterar repetição: ' + error.message
    } finally {
      botaoLoop.disabled = false
    }
  })

  areaFilaSala.addEventListener('click', async evento => {
    const controle = evento.target.closest('[data-room-effect-action]')
    if (!controle || !salaSelecionadaNaBiblioteca) return

    const acao = controle.dataset.roomEffectAction
    const itemId = controle.dataset.effectId
    controle.disabled = true

    try {
      const roomId = salaSelecionadaNaBiblioteca.room_id
      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      })

      if (error) throw error
      if (!data || data.room_status === 'closed') throw new Error('A sala foi encerrada.')

      const item = (data.queue || []).find(q => q.id === itemId && q.category === 'effects')
      if (!item || !item.signed_url) throw new Error('Efeito não encontrado na fila.')
      if (!item.url_expires_at || new Date(item.url_expires_at).getTime() <= Date.now()) {
        throw new Error('O link deste efeito expirou. Será necessário renová-lo.')
      }

      const estado = (data.effect_states || []).find(s => s.queue_item_id === itemId) || {}
      const player = await obterPlayerEfeito(item)
      const volume = Number(estado.volume ?? 100)
      let reproduzir = Boolean(estado.is_playing)
      let posicao = obterPosicaoEfeito(estado, player)

      if (acao === 'play') {
        reproduzir = true
      } else if (acao === 'pause') {
        reproduzir = false
      } else if (acao === 'stop') {
        reproduzir = false
        posicao = 0
      } else {
        throw new Error('Ação inválida.')
      }

      const { error: salvarErro } = await supabase.rpc('set_room_audio_effect_state', {
        p_room_id: roomId,
        p_item_id: itemId,
        p_is_playing: reproduzir,
        p_position_ms: posicao,
        p_volume: volume,
        p_loop_enabled: Boolean(estado.loop_enabled)
      })
      if (salvarErro) throw salvarErro

      if (reproduzir) {
        player.volume = volume / 100
        if (player.duration > 0) {
          player.currentTime = Math.min(posicao / 1000, Math.max(0, player.duration - 0.1))
        }
        await player.play()
      } else {
        player.pause()
        if (acao === 'stop') player.currentTime = 0
      }

      statusSala.textContent = acao === 'stop' ? 'Efeito parado.' :
        reproduzir ? 'Efeito reproduzindo.' : 'Efeito pausado.'
      await carregarFilaDaSala()
    } catch (error) {
      console.error('Erro ao controlar efeito:', error)
      statusSala.textContent = 'Não foi possível controlar o efeito: ' + error.message
    } finally {
      controle.disabled = false
    }
  })

  areaFilaSala.addEventListener('change', async evento => {
    const volumeControl = evento.target.closest('[data-room-effect-volume]')
    const seekControl = evento.target.closest('[data-room-effect-seek]')
    if ((!volumeControl && !seekControl) || !salaSelecionadaNaBiblioteca) return

    const itemId = volumeControl
      ? volumeControl.dataset.roomEffectVolume
      : seekControl.dataset.roomEffectSeek

    try {
      const roomId = salaSelecionadaNaBiblioteca.room_id
      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      })
      if (error) throw error
      if (!data || data.room_status === 'closed') {
        throw new Error('A sala foi encerrada. Os controles estão bloqueados.')
      }

      const item = (data?.queue || []).find(q => q.id === itemId && q.category === 'effects')
      if (!item) throw new Error('Efeito não encontrado na fila.')

      const estado = (data.effect_states || []).find(s => s.queue_item_id === itemId) || {}
      const player = await obterPlayerEfeito(item)
      const reproduzir = Boolean(estado.is_playing)
      let posicao = obterPosicaoEfeito(estado, player)
      let volume = Number(estado.volume ?? 100)

      if (volumeControl) {
        volume = Number(volumeControl.value)
        player.volume = volume / 100
        const indicador = areaFilaSala.querySelector('[data-effect-volume-value="' + itemId + '"]')
        if (indicador) indicador.textContent = volume + '%'
      }

      if (seekControl) {
        if (!Number.isFinite(player.duration) || player.duration <= 0) {
          throw new Error('Duração do efeito indisponível.')
        }
        posicao = Math.floor(player.duration * Number(seekControl.value))
        player.currentTime = posicao / 1000
      }

      const { error: salvarErro } = await supabase.rpc('set_room_audio_effect_state', {
        p_room_id: roomId,
        p_item_id: itemId,
        p_is_playing: reproduzir,
        p_position_ms: posicao,
        p_volume: volume,
        p_loop_enabled: Boolean(estado.loop_enabled)
      })
      if (salvarErro) throw salvarErro

      statusSala.textContent = volumeControl
        ? 'Volume individual atualizado.'
        : 'Posição do efeito atualizada.'
    } catch (error) {
      console.error('Erro ao atualizar efeito:', error)
      statusSala.textContent = 'Erro ao atualizar efeito: ' + error.message
    }
  })

  areaFilaMusicas.addEventListener('click', async evento => {
    const botao = evento.target.closest('[data-select-room-music]')
    if (!botao || botao.disabled || !salaSelecionadaNaBiblioteca) return

    botao.disabled = true

    try {
      const itemId = botao.dataset.selectRoomMusic
      const roomId = salaSelecionadaNaBiblioteca.room_id

      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      })

      if (error) throw error
      if (!data || data.room_status !== 'active') {
        throw new Error('A sala não está ativa.')
      }

      const item = (data.queue || []).find(
        faixa => faixa.id === itemId && faixa.category === 'music'
      )

      if (!item) throw new Error('Música não encontrada na fila.')
      if (!item.signed_url) throw new Error('Link da música indisponível.')
      if (!item.url_expires_at || new Date(item.url_expires_at).getTime() <= Date.now()) {
        throw new Error('O link desta música expirou. Será necessário renová-lo.')
      }

      const { error: salvarErro } = await supabase.rpc('set_room_audio_playback', {
        p_room_id: roomId,
        p_category: 'music',
        p_item_id: item.id,
        p_is_playing: false,
        p_position_ms: 0
      })

      if (salvarErro) throw salvarErro

      await carregarFilaDaSala()
      statusSala.textContent = 'Música selecionada no player. Aperte REPRODUZIR quando quiser.'
    } catch (error) {
      console.error('Erro ao selecionar música:', error)
      statusSala.textContent = 'Não foi possível selecionar a música: ' + error.message
    } finally {
      botao.disabled = false
    }
  })

  areaFilaMusicas.addEventListener('click', async evento => {
    const botao = evento.target.closest('[data-remove-room-music]')
    if (!botao || botao.disabled || !salaSelecionadaNaBiblioteca) return

    const confirmar = window.confirm(
      'Remover esta música da fila da sala? O arquivo continuará na sua biblioteca.'
    )
    if (!confirmar) return

    botao.disabled = true

    try {
      const { data, error } = await supabase.rpc('remove_room_music', {
        p_room_id: salaSelecionadaNaBiblioteca.room_id,
        p_item_id: botao.dataset.removeRoomMusic
      })

      if (error) throw error
      if (data !== true) throw new Error('Não foi possível remover a música.')

      await carregarFilaDaSala()
      statusSala.textContent = 'Música removida da fila. O arquivo continua na biblioteca.'
    } catch (error) {
      console.error('Erro ao remover música da fila:', error)
      statusSala.textContent = 'Erro ao remover música: ' + error.message
      botao.disabled = false
    }
  })

  const bibliotecaConteudo = document.querySelector('#library-tab-music').parentElement

  let faixaPendenteParaSala = null
  let salasDisponiveisParaSelecao = []
  let acaoPendenteSala = 'queue'

  bibliotecaConteudo.addEventListener('click', async evento => {
    const botaoCancelar = evento.target.closest('[data-cancel-room-selection]')

    if (botaoCancelar) {
      botaoCancelar.closest('.room-picker')?.remove()
      faixaPendenteParaSala = null
      salasDisponiveisParaSelecao = []
      acaoPendenteSala = 'queue'
      return
    }

    const botaoSala = evento.target.closest('[data-select-room]')

    if (botaoSala) {
      const sala = salasDisponiveisParaSelecao.find(
        item => item.room_id === botaoSala.dataset.selectRoom
      )

      const faixa = faixaPendenteParaSala

      if (!sala || !faixa || botaoSala.disabled) return

      if (acaoPendenteSala === 'direct') {
        botaoSala.disabled = true
        feedback.textContent = 'Iniciando reprodução direta...'
        try {
          await iniciarDireto(sala, faixa)
          bibliotecaConteudo.querySelector('.room-picker')?.remove()
          faixaPendenteParaSala = null
          salasDisponiveisParaSelecao = []
          acaoPendenteSala = 'queue'
        } catch (error) {
          feedback.textContent = 'Não foi possível tocar: ' + error.message
          botaoSala.disabled = false
        }
        return
      }

      botaoSala.disabled = true
      feedback.textContent = 'Preparando áudio para a sala...'

      try {
        const { data: linkData, error: linkErro } = await supabase.storage
          .from('audio-library')
          .createSignedUrl(faixa.storage_path, 3600)

        if (linkErro) throw linkErro

        if (!linkData?.signedUrl) {
          throw new Error('Não foi possível gerar o link temporário do áudio.')
        }

        const expiracao = new Date(Date.now() + 3600 * 1000).toISOString()

        const { error: filaErro } = await supabase.rpc('add_room_audio_track', {
          p_room_id: sala.room_id,
          p_track_id: faixa.id,
          p_category: faixa.category,
          p_signed_url: linkData.signedUrl,
          p_url_expires_at: expiracao
        })

        if (filaErro) throw filaErro

        feedback.textContent = `Áudio adicionado à sala "${sala.name}"!`
        await carregarFilaDaSala()
        bibliotecaConteudo.querySelector('.room-picker')?.remove()
        faixaPendenteParaSala = null
        salasDisponiveisParaSelecao = []
      } catch (error) {
        console.error('Erro ao adicionar áudio à sala:', error)
        feedback.textContent = 'Não foi possível adicionar o áudio: ' + error.message
        botaoSala.disabled = false
      }

      return
    }

    const botaoDireto = evento.target.closest('[data-direct-track]')
    if (botaoDireto && !botaoDireto.disabled) {
      const faixaDireta = faixas.find(f => f.id === botaoDireto.dataset.directTrack)
      if (!faixaDireta || !faixaDireta.storage_path) {
        feedback.textContent = 'Arquivo não encontrado.'
        return
      }

      botaoDireto.disabled = true
      try {
        if (salaSelecionadaNaBiblioteca) {
          await iniciarDireto(salaSelecionadaNaBiblioteca, faixaDireta)
        } else {
          const { data: salas, error } = await supabase.rpc('get_my_rooms')
          if (error) throw error
          const disponiveis = (salas || []).filter(s => s.status !== 'closed')
          if (!disponiveis.length) throw new Error('Você não possui salas disponíveis.')

          faixaPendenteParaSala = faixaDireta
          salasDisponiveisParaSelecao = disponiveis
          acaoPendenteSala = 'direct'

          bibliotecaConteudo.querySelector('.room-picker')?.remove()
          const seletor = document.createElement('div')
          seletor.className = 'room-picker'
          const titulo = document.createElement('strong')
          titulo.textContent = 'Escolha a sala para tocar "' + faixaDireta.title + '":'
          seletor.appendChild(titulo)

          disponiveis.forEach(sala => {
            const escolha = document.createElement('button')
            escolha.type = 'button'
            escolha.className = 'button button-secondary'
            escolha.dataset.selectRoom = sala.room_id
            escolha.textContent = sala.name
            seletor.appendChild(escolha)
          })

          const cancelar = document.createElement('button')
          cancelar.type = 'button'
          cancelar.className = 'button button-secondary'
          cancelar.dataset.cancelRoomSelection = ''
          cancelar.textContent = 'CANCELAR'
          seletor.appendChild(cancelar)
          feedback.insertAdjacentElement('afterend', seletor)
          feedback.textContent = 'Selecione uma sala.'
        }
      } catch (error) {
        feedback.textContent = 'Não foi possível iniciar: ' + error.message
      } finally {
        botaoDireto.disabled = false
      }
      return
    }

    const botao = evento.target.closest('[data-add-room-track]')
    if (!botao || botao.disabled) return

    const faixa = faixas.find(item => item.id === botao.dataset.addRoomTrack)

    if (!faixa || faixa.source_type !== 'file' || !faixa.storage_path) {
      feedback.textContent = 'Não foi possível localizar o arquivo selecionado.'
      return
    }

    botao.disabled = true
    feedback.textContent = 'Carregando suas salas...'

    try {
      if (salaSelecionadaNaBiblioteca) {
        const { data: linkData, error: linkErro } = await supabase.storage
          .from('audio-library')
          .createSignedUrl(faixa.storage_path, 3600)

        if (linkErro) throw linkErro
        if (!linkData?.signedUrl) {
          throw new Error('Não foi possível gerar o link temporário do áudio.')
        }

        const expiracao = new Date(Date.now() + 3600 * 1000).toISOString()
        const { error: filaErro } = await supabase.rpc('add_room_audio_track', {
          p_room_id: salaSelecionadaNaBiblioteca.room_id,
          p_track_id: faixa.id,
          p_category: faixa.category,
          p_signed_url: linkData.signedUrl,
          p_url_expires_at: expiracao
        })

        if (filaErro) throw filaErro

        await carregarFilaDaSala()
        feedback.textContent = `Áudio adicionado à sala "${salaSelecionadaNaBiblioteca.name}"!`
        return
      }

      const { data: salas, error: salasErro } =
        await supabase.rpc('get_my_rooms')

      if (salasErro) throw salasErro

      const disponiveis = (salas || []).filter(
        sala => sala.status !== 'closed'
      )

      if (disponiveis.length === 0) {
        feedback.textContent = 'Você não tem salas ativas. Abra ou reative uma sala primeiro.'
        return
      }

      faixaPendenteParaSala = faixa
      salasDisponiveisParaSelecao = disponiveis

      bibliotecaConteudo.querySelector('.room-picker')?.remove()

      const seletor = document.createElement('div')
      seletor.className = 'room-picker'

      const titulo = document.createElement('strong')
      titulo.textContent = `Escolha a sala para enviar "${faixa.title}":`
      seletor.appendChild(titulo)

      disponiveis.forEach(sala => {
        const botaoSala = document.createElement('button')
        botaoSala.type = 'button'
        botaoSala.className = 'button button-secondary'
        botaoSala.dataset.selectRoom = sala.room_id
        botaoSala.textContent = sala.name
        seletor.appendChild(botaoSala)
      })

      const cancelar = document.createElement('button')
      cancelar.type = 'button'
      cancelar.className = 'button button-secondary'
      cancelar.dataset.cancelRoomSelection = ''
      cancelar.textContent = 'CANCELAR'
      seletor.appendChild(cancelar)

      feedback.insertAdjacentElement('afterend', seletor)
      feedback.textContent = 'Selecione uma sala ativa.'
    } catch (error) {
      console.error('Erro ao carregar salas:', error)
      feedback.textContent = 'Não foi possível carregar suas salas: ' + error.message
    } finally {
      botao.disabled = false
    }
  })

  document.querySelectorAll('[data-create-playlist]').forEach(botao => {
    botao.addEventListener('click', async () => {
      const categoria = botao.dataset.createPlaylist
      const nome = window.prompt('Digite o nome da playlist:')
      if (nome === null) return

      const nomeLimpo = nome.trim()

      if (!nomeLimpo || nomeLimpo.length > 100) {
        feedback.textContent = 'Digite um nome de até 100 caracteres.'
        return
      }

      botao.disabled = true
      feedback.textContent = 'Criando playlist...'

      try {
        const { error } = await supabase.from('audio_playlists').insert({
          owner_id: usuario.id,
          name: nomeLimpo,
          category: categoria
        })

        if (error) throw error
        await carregarBiblioteca()
      } catch (error) {
        console.error('Erro ao criar playlist:', error)
        feedback.textContent = 'Não foi possível criar a playlist: ' + error.message
      } finally {
        botao.disabled = false
      }
    })
  })

  document.querySelectorAll('[data-select-files]').forEach(botao => {
    botao.addEventListener('click', () => {
      document.querySelector(`#library-file-${botao.dataset.selectFiles}`).click()
    })
  })

  const tiposPermitidos = {
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    m4a: 'audio/mp4',
    mp4: 'audio/mp4',
    aac: 'audio/aac',
    flac: 'audio/flac',
    webm: 'audio/webm'
  }

  for (const categoria of ['music', 'effects']) {
    const input = document.querySelector(`#library-file-${categoria}`)

    input.addEventListener('change', async () => {
      const arquivos = Array.from(input.files || [])
      if (!arquivos.length) return

      const playlistId = document.querySelector(`#library-playlist-${categoria}`).value || null
      const botao = document.querySelector(`[data-select-files="${categoria}"]`)
      botao.disabled = true

      let enviados = 0

      try {
        for (const arquivo of arquivos) {
          const extensao = arquivo.name.split('.').pop().toLowerCase()
          const mime = tiposPermitidos[extensao]

          if (!mime || arquivo.size === 0 || arquivo.size > 50 * 1024 * 1024) {
            throw new Error(
              `${arquivo.name}: formato não aceito ou arquivo vazio/maior que 50 MB.`
            )
          }

          feedback.textContent = `Enviando ${arquivo.name}...`

          const nomeSeguro = arquivo.name
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9._-]/g, '_')

          const caminho = `${usuario.id}/${crypto.randomUUID()}-${nomeSeguro}`

          const { error: uploadErro } = await supabase.storage
            .from('audio-library')
            .upload(caminho, arquivo, {
              contentType: mime,
              upsert: false
            })

          if (uploadErro) throw uploadErro

          const titulo = arquivo.name.replace(/\.[^.]+$/, '')

          const { error: bancoErro } = await supabase
            .from('audio_tracks')
            .insert({
              owner_id: usuario.id,
              playlist_id: playlistId,
              title: titulo,
              category: categoria,
              source_type: 'file',
              storage_path: caminho,
              source_url: null
            })

          if (bancoErro) {
            await supabase.storage.from('audio-library').remove([caminho])
            throw bancoErro
          }

          enviados++
        }

        feedback.textContent = `${enviados} arquivo(s) enviado(s) com sucesso.`
        await carregarBiblioteca()
      } catch (error) {
        console.error('Erro ao importar áudio:', error)
        feedback.textContent = `Erro no envio (${enviados} concluído(s)): ${error.message}`
        await carregarBiblioteca()
      } finally {
        botao.disabled = false
        input.value = ''
      }
    })
  }

  for (const categoria of ['music', 'effects']) {
    const input = document.querySelector(`#library-folder-${categoria}`)
    const botao = document.querySelector(`[data-select-folder="${categoria}"]`)

    botao.addEventListener('click', () => input.click())

    input.addEventListener('change', async () => {
      const arquivos = Array.from(input.files || [])
      if (!arquivos.length) return

      botao.disabled = true
      let enviados = 0
      let falhas = 0

      try {
        const nomePasta = (arquivos[0].webkitRelativePath || arquivos[0].name)
          .split('/')[0]
          .trim()
          .slice(0, 100) || 'Nova playlist'

        feedback.textContent = `Criando playlist ${nomePasta}...`

        const { data: playlist, error: playlistErro } = await supabase
          .from('audio_playlists')
          .insert({
            owner_id: usuario.id,
            name: nomePasta,
            category: categoria
          })
          .select('id')
          .single()

        if (playlistErro) throw playlistErro

        for (const arquivo of arquivos) {
          const extensao = arquivo.name.split('.').pop().toLowerCase()
          const mime = tiposPermitidos[extensao]

          if (!mime || arquivo.size === 0 || arquivo.size > 50 * 1024 * 1024) {
            falhas++
            continue
          }

          feedback.textContent = `Enviando ${arquivo.name}... (${enviados + 1}/${arquivos.length})`

          const nomeSeguro = arquivo.name
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9._-]/g, '_')

          const caminho = `${usuario.id}/${crypto.randomUUID()}-${nomeSeguro}`

          try {
            const { error: uploadErro } = await supabase.storage
              .from('audio-library')
              .upload(caminho, arquivo, {
                contentType: mime,
                upsert: false
              })

            if (uploadErro) throw uploadErro

            const titulo = arquivo.name.replace(/\.[^.]+$/, '')

            const { error: bancoErro } = await supabase
              .from('audio_tracks')
              .insert({
                owner_id: usuario.id,
                playlist_id: playlist.id,
                title: titulo,
                category: categoria,
                source_type: 'file',
                storage_path: caminho,
                source_url: null
              })

            if (bancoErro) {
              await supabase.storage.from('audio-library').remove([caminho])
              throw bancoErro
            }

            enviados++
          } catch (error) {
            console.error(`Erro ao importar ${arquivo.name}:`, error)
            falhas++
          }
        }

        feedback.textContent = `Pasta importada: ${enviados} áudio(s) enviado(s), ${falhas} ignorado(s) ou com erro.`
        await carregarBiblioteca()
      } catch (error) {
        console.error('Erro ao importar pasta:', error)
        feedback.textContent = 'Não foi possível importar a pasta: ' + error.message
      } finally {
        botao.disabled = false
        input.value = ''
      }
    })
  }

  try {
    await carregarBiblioteca()
  } catch (error) {
    console.error('Erro ao carregar biblioteca:', error)
    feedback.textContent = 'Não foi possível carregar a biblioteca: ' + error.message
  }
}
function mostrarCriacao() {
  app.innerHTML = `
    <main class="creation-page">
      <header class="topbar">
        <div class="brand">
          <span class="brand-icon">♫</span>
          <span>MESTRE DO BARULHO</span>
        </div>
        <span class="status">NOVA SALA</span>
      </header>

      <section class="creation-content">
        <button class="back-button" id="back-home">
          <span>←</span> VOLTAR
        </button>

        <div class="eyebrow">
          <span class="eyebrow-line"></span>
          CONFIGURAÇÃO DA SALA
        </div>

        <h1>Criar <span>sala.</span></h1>

        <p class="creation-description">
          Prepare um espaço para sua próxima aventura.
          Defina o nome e quantos jogadores poderão participar.
        </p>

        <form class="creation-card" id="creation-form">
          <label for="room-name">NOME DA SALA</label>
          <input
            id="room-name"
            name="roomName"
            type="text"
            maxlength="40"
            placeholder="Ex.: A Maldição do Mar"
            required
            autocomplete="off"
          >

          <label for="player-limit">LIMITE DE JOGADORES</label>
          <select id="player-limit" name="playerLimit">
            <option value="2">2 jogadores</option>
            <option value="3">3 jogadores</option>
            <option value="4">4 jogadores</option>
            <option value="5" selected>5 jogadores</option>
            <option value="6">6 jogadores</option>
            <option value="7">7 jogadores</option>
            <option value="8">8 jogadores</option>
            <option value="10">10 jogadores</option>
            <option value="12">12 jogadores</option>
            <option value="15">15 jogadores</option>
            <option value="20">20 jogadores</option>
          </select>

          <p class="field-hint">
            Você será o mestre e terá controle sobre os áudios da sala.
          </p>

          <button class="button button-primary create-submit" type="submit">
            CRIAR SALA <span>→</span>
          </button>

          <p class="form-feedback" id="form-feedback" aria-live="polite"></p>
        </form>
      </section>

      <footer class="footer">
        <span>MESTRE DO BARULHO</span>
        <span>CRIE. CONECTE. NARRE.</span>
      </footer>
    </main>
  `

  document.querySelector('#back-home').addEventListener('click', mostrarInicio)

  document.querySelector('#creation-form').addEventListener('submit', async (event) => {
    event.preventDefault()

    const nome = document.querySelector('#room-name').value.trim()
    const limite = Number(document.querySelector('#player-limit').value)
    const feedback = document.querySelector('#form-feedback')
    const botao = document.querySelector('.create-submit')

    if (!nome) {
      feedback.textContent = 'Digite um nome para sua sala.'
      return
    }

    botao.disabled = true
    feedback.textContent = 'Criando sua sala...'

    try {
      const bytes = crypto.getRandomValues(new Uint8Array(32))
      const token = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')

      const { data, error } = await supabase.rpc('create_room', {
        p_name: nome,
        p_max_players: limite,
        p_host_token: token
      })

      if (error) throw error

      if (!data || !data.length || !data[0].room_id || !data[0].invite_code) {
        throw new Error('O Supabase não retornou os dados da sala.')
      }

      const sala = data[0]

      localStorage.setItem(`mestre_barulho_host_${sala.room_id}`, token)
      localStorage.setItem('mestre_barulho_sala_atual', sala.room_id)
      await mostrarSala(sala.room_id, 'host', token)
      return

      app.innerHTML = `
        <main class="creation-page">
          <header class="topbar">
            <div class="brand">
              <span class="brand-icon">♫</span>
              <span>MESTRE DO BARULHO</span>
            </div>
            <span class="status">SALA CRIADA</span>
          </header>

          <section class="creation-content">
            <div class="eyebrow">
              <span class="eyebrow-line"></span>
              TUDO PRONTO
            </div>

            <h1>Sala <span>criada.</span></h1>

            <p class="creation-description">
              ${nome.replace(/[&<>"']/g, caractere => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
              })[caractere])}
            </p>

            <div class="creation-card">
              <label>CÓDIGO DE CONVITE</label>
              <div class="invite-code" id="invite-code">${sala.invite_code}</div>

              <button class="button button-primary create-submit" id="copy-invite" type="button">
                COPIAR CÓDIGO
              </button>

              <p class="form-feedback" id="invite-feedback" aria-live="polite">
                Compartilhe este código com seus jogadores.
              </p>
            </div>
          </section>

          <footer class="footer">
            <span>MESTRE DO BARULHO</span>
            <span>CRIE. CONECTE. NARRE.</span>
          </footer>
        </main>
      `

      document.querySelector('#copy-invite').addEventListener('click', async () => {
        const mensagem = document.querySelector('#invite-feedback')

        try {
          await navigator.clipboard.writeText(sala.invite_code)
          mensagem.textContent = 'Código copiado!'
        } catch {
          mensagem.textContent = `Código: ${sala.invite_code}`
        }
      })

    } catch (error) {
      console.error('Erro ao criar sala:', error)
      feedback.textContent = error.message || 'Não foi possível criar a sala.'
      botao.disabled = false
    }
  })
}


async function mostrarMinhasSalas() {
  app.innerHTML = `
    <main class="creation-page">
      <header class="topbar">
        <div class="brand">
          <span class="brand-icon">♫</span>
          <span>MESTRE DO BARULHO</span>
        </div>
        <span class="status">SUAS SALAS</span>
      </header>

      <section class="creation-content">
        <div class="creation-card">
          <div class="eyebrow">
            <span class="eyebrow-line"></span>
            GERENCIAMENTO
          </div>

          <h1>Minhas <span>salas.</span></h1>
          <p class="description">Consulte e acesse as salas criadas pela sua conta.</p>

          <div id="my-rooms-feedback" class="form-feedback"></div>
          <div id="my-rooms-list"></div>

          <div class="actions">
            <button class="button button-secondary" id="refresh-my-rooms">
              ATUALIZAR
            </button>
            <button class="button button-secondary" id="back-home">
              VOLTAR
            </button>
          </div>
        </div>
      </section>
    </main>
  `

  const lista = document.querySelector('#my-rooms-list')
  const feedback = document.querySelector('#my-rooms-feedback')

  async function carregarSalas() {
    lista.innerHTML = '<p>Carregando salas...</p>'
    feedback.textContent = ''

    const { data, error } = await supabase.rpc('get_my_rooms')

    if (error) {
      console.error('Erro ao carregar salas:', error)
      feedback.textContent = 'Não foi possível carregar suas salas.'
      lista.innerHTML = ''
      return
    }

    if (!data || data.length === 0) {
      lista.innerHTML = '<p>Você ainda não criou nenhuma sala.</p>'
      return
    }

    lista.innerHTML = data.map(sala => {
      const situacao = sala.status === 'closed' ? 'ENCERRADA' : 'ATIVA'

      const podeAbrir = sala.status === 'active' || sala.status === 'suspended'
      const podeReativar = sala.status === 'closed'

      return `
        <article class="creation-card" style="margin-top: 16px;">
          <h2>${escaparHTML(sala.name)}</h2>
          <p>CÓDIGO: <strong>${escaparHTML(sala.invite_code)}</strong></p>
          <p>LIMITE: ${sala.max_players} jogadores</p>
          <p>SITUAÇÃO: ${situacao}</p>
          <div class="actions">
            ${podeAbrir ? `
              <button class="button button-primary open-room" data-room-id="${sala.room_id}">
                ABRIR SALA
              </button>
            ` : ''}
            ${podeReativar ? `
              <button class="button button-primary reactivate-room" data-room-id="${sala.room_id}">
                REATIVAR SALA
              </button>
            ` : ''}
            <button class="button button-secondary delete-room" data-room-id="${sala.room_id}">
              EXCLUIR SALA
            </button>
          </div>
        </article>
      `
    }).join('')

    lista.querySelectorAll('.open-room').forEach(botao => {
      botao.addEventListener('click', () => {
        mostrarSala(botao.dataset.roomId, 'host', null)
      })
    })

    lista.querySelectorAll('.reactivate-room').forEach(botao => {
      botao.addEventListener('click', async () => {
        const confirmar = window.confirm(
          'Deseja reativar esta sala? O código de convite original será mantido.'
        )

        if (!confirmar) return

        botao.disabled = true
        feedback.textContent = 'Reativando sala...'

        try {
          const { data, error } = await supabase.rpc('reactivate_my_room', {
            p_room_id: botao.dataset.roomId
          })

          if (error) throw error
          if (data !== true) throw new Error('Não foi possível reativar a sala.')

          feedback.textContent = 'Sala reativada!'
          await mostrarSala(botao.dataset.roomId, 'host', null)
        } catch (error) {
          console.error('Erro ao reativar sala:', error)
          feedback.textContent = error.message || 'Não foi possível reativar a sala.'
          botao.disabled = false
        }
      })
    })

    lista.querySelectorAll('.delete-room').forEach(botao => {
      botao.addEventListener('click', async () => {
        const confirmar = window.confirm(
          'Tem certeza que deseja excluir esta sala permanentemente? Os participantes também serão removidos. Esta ação não pode ser desfeita.'
        )

        if (!confirmar) return

        botao.disabled = true
        feedback.textContent = 'Excluindo sala...'

        const { data, error } = await supabase.rpc('delete_my_room', {
          p_room_id: botao.dataset.roomId
        })

        if (error || data !== true) {
          console.error('Erro ao excluir sala:', error)
          feedback.textContent = error?.message || 'Não foi possível excluir a sala.'
          botao.disabled = false
          return
        }

        feedback.textContent = 'Sala excluída.'
        await carregarSalas()
      })
    })
  }

  document.querySelector('#refresh-my-rooms').addEventListener('click', carregarSalas)
  document.querySelector('#back-home').addEventListener('click', mostrarInicio)

  await carregarSalas()
}

function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[caractere])
}

function mostrarEntrada() {
  app.innerHTML = `
    <main class="creation-page">
      <header class="topbar">
        <div class="brand">
          <span class="brand-icon">♫</span>
          <span>MESTRE DO BARULHO</span>
        </div>
        <span class="status">ENTRAR EM SALA</span>
      </header>

      <section class="creation-content">
        <button class="back-button" id="back-home">
          <span>←</span> VOLTAR
        </button>

        <div class="eyebrow">
          <span class="eyebrow-line"></span>
          CONECTAR À AVENTURA
        </div>

        <h1>Entrar em <span>sala.</span></h1>

        <p class="creation-description">
          Digite o código de convite recebido do mestre
          e escolha como você será identificado na sala.
        </p>

        <form class="creation-card" id="join-form">
          <label for="invite-code">CÓDIGO DE CONVITE</label>
          <input
            id="invite-code"
            name="inviteCode"
            type="text"
            maxlength="12"
            placeholder="Ex.: ABC123"
            required
            autocomplete="off"
          >

          <label for="player-name">SEU APELIDO</label>
          <input
            id="player-name"
            name="playerName"
            type="text"
            maxlength="20"
            placeholder="Como quer ser chamado?"
            required
            autocomplete="nickname"
          >

          <p class="field-hint">
            Seu apelido será exibido para os participantes da sala.
          </p>

          <button class="button button-primary create-submit" type="submit">
            ENTRAR NA SALA <span>→</span>
          </button>

          <p class="form-feedback" id="join-feedback" aria-live="polite"></p>
        </form>
      </section>

      <footer class="footer">
        <span>MESTRE DO BARULHO</span>
        <span>CRIE. CONECTE. NARRE.</span>
      </footer>
    </main>
  `

  document.querySelector('#back-home').addEventListener('click', mostrarInicio)

  const campoCodigo = document.querySelector('#invite-code')

  campoCodigo.addEventListener('input', () => {
    campoCodigo.value = campoCodigo.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
  })

  document.querySelector('#join-form').addEventListener('submit', async (event) => {
    event.preventDefault()

    const codigo = campoCodigo.value.trim().toUpperCase()
    const apelido = document.querySelector('#player-name').value.trim()
    const feedback = document.querySelector('#join-feedback')
    const botao = document.querySelector('.create-submit')

    if (!codigo || !apelido) {
      feedback.textContent = 'Preencha o código e seu apelido.'
      return
    }

    botao.disabled = true
    feedback.textContent = 'Conectando à sala...'

    try {
      let data = null
      let token = null

      const prefixo = 'mestre_barulho_participant_'

      for (const chave of Object.keys(localStorage)) {
        if (!chave.startsWith(prefixo)) continue

        try {
          const salvo = JSON.parse(localStorage.getItem(chave))

          if (
            !salvo?.token ||
            salvo.nickname?.trim().toLowerCase() !== apelido.toLowerCase()
          ) continue

          const tentativa = await supabase.rpc('reconnect_room', {
            p_invite_code: codigo,
            p_nickname: apelido,
            p_session_token: salvo.token
          })

          if (
            !tentativa.error &&
            tentativa.data?.length &&
            tentativa.data[0].participant_id &&
            tentativa.data[0].room_id
          ) {
            data = tentativa.data
            token = salvo.token
            break
          }
        } catch (erro) {
          console.warn('Não foi possível recuperar esta participação:', erro)
        }
      }

      if (!data) {
        const bytes = crypto.getRandomValues(new Uint8Array(32))
        token = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')

        const resposta = await supabase.rpc('join_room', {
          p_invite_code: codigo,
          p_nickname: apelido,
          p_session_token: token
        })

        if (resposta.error) throw resposta.error
        data = resposta.data
      }

      if (!data || !data.length || !data[0].participant_id || !data[0].room_id) {
        throw new Error('O Supabase não retornou os dados da participação.')
      }

      const participante = data[0]

      localStorage.setItem(`mestre_barulho_participant_${participante.participant_id}`, JSON.stringify({
        token,
        roomId: participante.room_id,
        nickname: apelido
      }))

      localStorage.setItem('mestre_barulho_participante_atual', participante.participant_id)
      localStorage.setItem('mestre_barulho_sala_atual', participante.room_id)
      await mostrarSala(participante.room_id, 'player', token, participante.participant_id)
      return

      feedback.textContent = `Você entrou na sala! Bem-vindo, ${apelido}.`
      botao.textContent = 'CONECTADO'

    } catch (error) {
      console.error('Erro ao entrar na sala:', error)
      feedback.textContent = error.message || 'Não foi possível entrar na sala.'
      botao.disabled = false
    }
  })
}


async function mostrarSala(roomId, tipo, token, participantId = null) {
  app.innerHTML = `
    <main class="creation-page">
      <header class="topbar">
        <div class="brand">
          <span class="brand-icon">♫</span>
          <span>MESTRE DO BARULHO</span>
        </div>
        <span class="status">SALA CONECTADA</span>
      </header>

      <section class="creation-content">
        <div class="eyebrow">
          <span class="eyebrow-line"></span>
          SUA AVENTURA
        </div>

        <h1>Sua <span>sala.</span></h1>
        <p class="creation-description" id="room-description">Carregando informações da sala...</p>

        <div class="creation-card">
          <label>NOME DA SALA</label>
          <h2 id="room-name-display">Carregando...</h2>

          <label>CÓDIGO DE CONVITE</label>
          <div class="invite-code" id="room-code-display">--------</div>

          <button class="button button-primary create-submit" id="copy-room-code" type="button">COPIAR CÓDIGO</button>

          <p class="form-feedback" id="room-feedback" aria-live="polite"></p>

          <nav class="room-tabs" role="tablist" aria-label="Seções da sala">
            <button class="room-tab active" type="button" data-room-tab="music" aria-selected="true">MÚSICAS</button>
            <button class="room-tab" type="button" data-room-tab="effects" aria-selected="false">EFEITOS SONOROS</button>
            <button class="room-tab" type="button" data-room-tab="participants" aria-selected="false">PARTICIPANTES</button>
          </nav>

          <section class="room-tab-panel" id="room-tab-music">
            <div class="room-panel-heading">CANAIS DE MÚSICA</div>

            ${tipo === 'host' ? `
              <div class="room-volume-control">
                <label for="master-music-volume">VOLUME GERAL DA SALA</label>
                <input id="master-music-volume" type="range" min="0" max="100" value="100">
                <span id="master-music-value">100%</span>
              </div>
            ` : ''}

            <div class="room-volume-control">
              <label for="local-music-volume">MEU VOLUME</label>
              <input id="local-music-volume" type="range" min="0" max="100" value="100">
              <span id="local-music-value">100%</span>
            </div>

            <p class="room-panel-empty">Os canais de música aparecerão aqui.</p>
          </section>

          <section class="room-tab-panel" id="room-tab-effects" hidden>
            <div class="room-panel-heading">CANAIS DE EFEITOS SONOROS</div>

            ${tipo === 'host' ? `
              <div class="room-volume-control">
                <label for="master-sfx-volume">VOLUME GERAL DA SALA</label>
                <input id="master-sfx-volume" type="range" min="0" max="100" value="100">
                <span id="master-sfx-value">100%</span>
              </div>
            ` : ''}

            <div class="room-volume-control">
              <label for="local-sfx-volume">MEU VOLUME</label>
              <input id="local-sfx-volume" type="range" min="0" max="100" value="100">
              <span id="local-sfx-value">100%</span>
            </div>

            ${tipo === 'host' ? '<div id="room-effects-list"></div>' : ''}
                <p class="room-panel-empty" id="room-effects-status">Nenhum efeito em reprodução.</p>
          </section>

          <section class="room-tab-panel" id="room-tab-participants" hidden>
            <label>PARTICIPANTES</label>
            <div id="room-participants">Carregando participantes...</div>
            <button class="button button-secondary create-submit" id="refresh-room" type="button">ATUALIZAR PARTICIPANTES</button>
          </section>

          <button class="button button-secondary create-submit" id="leave-room-view" type="button">VOLTAR AO INÍCIO</button>
        </div>
      </section>

      <footer class="footer">
        <span>MESTRE DO BARULHO</span>
        <span>CRIE. CONECTE. NARRE.</span>
      </footer>
    </main>
  `

  const feedback = document.querySelector('#room-feedback')
  const participantes = document.querySelector('#room-participants')
  const statusDisplay = document.querySelector('.status')

  const abasSala = document.querySelectorAll('[data-room-tab]')
  const paineisSala = {
    music: document.querySelector('#room-tab-music'),
    effects: document.querySelector('#room-tab-effects'),
    participants: document.querySelector('#room-tab-participants')
  }

  abasSala.forEach(aba => {
    aba.addEventListener('click', () => {
      const selecionada = aba.dataset.roomTab

      abasSala.forEach(item => {
        const ativa = item.dataset.roomTab === selecionada
        item.classList.toggle('active', ativa)
        item.setAttribute('aria-selected', String(ativa))
      })

      Object.entries(paineisSala).forEach(([nome, painel]) => {
        painel.hidden = nome !== selecionada
      })
    })
  })


  const identificadorLocal = tipo === 'player' ? participantId : 'host'
  const chaveVolumeLocal = categoria =>
    `mestre_barulho_volume_${roomId}_${identificadorLocal}_${categoria}`

  function lerVolumeLocal(categoria) {
    const salvo = Number(localStorage.getItem(chaveVolumeLocal(categoria)))
    return Number.isFinite(salvo) && localStorage.getItem(chaveVolumeLocal(categoria)) !== null
      ? Math.max(0, Math.min(100, salvo))
      : 100
  }

  function configurarVolumeLocal(categoria) {
    const sufixo = categoria === 'music' ? 'music' : 'sfx'
    const controle = document.querySelector(`#local-${sufixo}-volume`)
    const indicador = document.querySelector(`#local-${sufixo}-value`)

    if (!controle || !indicador) return

    controle.value = lerVolumeLocal(categoria)
    indicador.textContent = `${controle.value}%`

    controle.addEventListener('input', () => {
      const valor = Number(controle.value)
      indicador.textContent = `${valor}%`
      localStorage.setItem(chaveVolumeLocal(categoria), String(valor))
    })
  }

  configurarVolumeLocal('music')
  configurarVolumeLocal('effects')

  // Player exclusivo para reprodução direta dos participantes.
  const playerDiretoSala = tipo === 'player' ? new Audio() : null
  let volumeGeralMusica = 100

  function aplicarVolumeDiretoSala() {
    if (!playerDiretoSala) return

    playerDiretoSala.volume = Math.max(0, Math.min(1,
      (volumeGeralMusica / 100) * (lerVolumeLocal('music') / 100)
    ))
  }

  function encerrarPlayerDiretoSala() {
    if (!playerDiretoSala) return

    playerDiretoSala.pause()
    playerDiretoSala.removeAttribute('src')
    playerDiretoSala.load()
  }

  // Player exclusivo da música normal da fila para participantes.
  const playerMusicaFilaSala = tipo === 'player' ? new Audio() : null

  function aplicarVolumeMusicaFilaSala() {
    if (!playerMusicaFilaSala) return
    playerMusicaFilaSala.volume = Math.max(0, Math.min(1,
      (volumeGeralMusica / 100) * (lerVolumeLocal('music') / 100)
    ))
  }

  function encerrarPlayerMusicaFilaSala() {
    if (!playerMusicaFilaSala) return
    playerMusicaFilaSala.pause()
    playerMusicaFilaSala.removeAttribute('src')
    playerMusicaFilaSala.load()
  }

  // Players independentes dos efeitos em cada dispositivo.
  const playersDeEfeitosSala = new Map()
  let volumeGeralEfeitos = 100
  let sincronizacaoEmAndamento = false

  function volumeLocalEfeitos() {
    return lerVolumeLocal('effects') / 100
  }

  function aplicarVolumesEfeitos() {
    for (const [id, player] of playersDeEfeitosSala) {
      const volumeIndividual = Number(player.dataset.volumeIndividual || 100) / 100
      player.volume = Math.max(0, Math.min(1,
        (volumeGeralEfeitos / 100) * volumeLocalEfeitos() * volumeIndividual
      ))
    }
  }

  function obterPosicaoSincronizada(estado) {
    let posicao = Number(estado.position_ms || 0)

    if (estado.is_playing && estado.started_at) {
      posicao += Math.max(0,
        Date.now() - new Date(estado.started_at).getTime()
      )
    }

    return posicao / 1000
  }


  // CONTROLES INDIVIDUAIS DOS EFEITOS NA SALA
  const listaEfeitosSala = document.querySelector('#room-effects-list')

  if (tipo === 'host' && listaEfeitosSala) {
    async function obterDadosEfeitoSala(itemId) {
      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: null,
        p_session_token: null
      })

      if (error) throw error
      if (!data || data.room_status === 'closed') {
        throw new Error('A sala foi encerrada.')
      }

      const item = (data.queue || []).find(q =>
        q.id === itemId && q.category === 'effects'
      )

      if (!item || !item.signed_url) {
        throw new Error('Efeito não encontrado ou link expirado.')
      }

      const estado = (data.effect_states || []).find(s =>
        s.queue_item_id === itemId
      ) || {}

      return { item, estado }
    }

    async function salvarEstadoEfeitoSala(itemId, estado, reproduzir, posicao, volume, loop) {
      const { error } = await supabase.rpc('set_room_audio_effect_state', {
        p_room_id: roomId,
        p_item_id: itemId,
        p_is_playing: reproduzir,
        p_position_ms: Math.max(0, Math.round(posicao)),
        p_volume: Math.max(0, Math.min(100, Math.round(volume))),
        p_loop_enabled: Boolean(loop)
      })

      if (error) throw error
    }

    listaEfeitosSala.addEventListener('click', async evento => {
      const botaoAcao = evento.target.closest('[data-room-tab-effect-action]')
      const botaoLoop = evento.target.closest('[data-room-tab-effect-loop]')
      const botao = botaoAcao || botaoLoop

      if (!botao) return

      const itemId = botao.dataset.effectId || botao.dataset.roomTabEffectLoop
      if (!itemId) return

      listaEfeitosSala.querySelectorAll('button').forEach(b => {
        b.disabled = true
      })

      try {
        const { item, estado } = await obterDadosEfeitoSala(itemId)
        let player = playersDeEfeitosSala.get(itemId)

        if (!player) {
          player = new Audio(item.signed_url)
          player.preload = 'auto'
          playersDeEfeitosSala.set(itemId, player)
        } else if (player.src !== item.signed_url) {
          player.src = item.signed_url
          player.load()
        }

        const volume = Number(estado.volume ?? 100)
        let posicao = obterPosicaoSincronizada(estado) * 1000
        let reproduzir = Boolean(estado.is_playing)
        let loop = Boolean(estado.loop_enabled)

        if (botaoLoop) {
          loop = !loop
        } else {
          const acao = botaoAcao.dataset.roomTabEffectAction

          if (acao === 'play') reproduzir = true
          else if (acao === 'pause') reproduzir = false
          else if (acao === 'stop') {
            reproduzir = false
            posicao = 0
          } else {
            throw new Error('Ação inválida.')
          }
        }

        await salvarEstadoEfeitoSala(
          itemId, estado, reproduzir, posicao, volume, loop
        )

        player.loop = loop
        player.dataset.volumeIndividual = String(volume)
        aplicarVolumesEfeitos()

        if (reproduzir) {
          if (player.readyState >= 1) {
            player.currentTime = Math.max(0, posicao / 1000)
          } else {
            await new Promise((resolve, reject) => {
              player.addEventListener('loadedmetadata', resolve, { once: true })
              player.addEventListener('error', reject, { once: true })
              player.load()
            })
            player.currentTime = Math.max(0, posicao / 1000)
          }

          await player.play()
        } else {
          player.pause()
          if (botaoAcao?.dataset.roomTabEffectAction === 'stop') {
            player.currentTime = 0
          }
        }

        await sincronizarEfeitosDaSala()
      } catch (error) {
        console.error('Erro no controle do efeito da sala:', error)
        if (feedback) feedback.textContent = 'Erro ao controlar efeito: ' + error.message
      } finally {
        listaEfeitosSala.querySelectorAll('button').forEach(b => {
          b.disabled = false
        })
      }
    })

    listaEfeitosSala.addEventListener('change', async evento => {
      const controleVolume = evento.target.closest('[data-room-tab-effect-volume]')
      const controleSeek = evento.target.closest('[data-room-tab-effect-seek]')
      const controle = controleVolume || controleSeek

      if (!controle) return

      const itemId = controleVolume
        ? controleVolume.dataset.roomTabEffectVolume
        : controleSeek.dataset.roomTabEffectSeek

      try {
        const { item, estado } = await obterDadosEfeitoSala(itemId)
        const player = playersDeEfeitosSala.get(itemId)

        if (!player) throw new Error('Player do efeito não encontrado.')

        const volume = controleVolume
          ? Number(controleVolume.value)
          : Number(estado.volume ?? 100)

        const posicao = controleSeek && Number.isFinite(player.duration)
          ? player.duration * Number(controleSeek.value) / 1000 * 1000
          : obterPosicaoSincronizada(estado) * 1000

        if (controleVolume) {
          player.dataset.volumeIndividual = String(volume)
          aplicarVolumesEfeitos()

          const valor = listaEfeitosSala.querySelector(
            '[data-room-tab-effect-volume-value="' + itemId + '"]'
          )
          if (valor) valor.textContent = volume + '%'
        }

        if (controleSeek) {
          player.currentTime = posicao / 1000
        }

        await salvarEstadoEfeitoSala(
          itemId,
          estado,
          Boolean(estado.is_playing),
          posicao,
          volume,
          Boolean(estado.loop_enabled)
        )
      } catch (error) {
        console.error('Erro ao ajustar efeito da sala:', error)
        if (feedback) feedback.textContent = 'Erro ao ajustar efeito: ' + error.message
      }
    })
  }

  async function sincronizarEfeitosDaSala() {
    if (sincronizacaoEmAndamento || salaEncerrada) return
    sincronizacaoEmAndamento = true

    try {
      const { data, error } = await supabase.rpc('get_room_audio_state', {
        p_room_id: roomId,
        p_participant_id: tipo === 'player' ? participantId : null,
        p_session_token: tipo === 'player' ? token : null
      })

      if (error) throw error
      if (!data || data.room_status === 'closed') return

      console.info('[DIAGNÓSTICO DA SALA]', {
      tipo,
      room_status: data?.room_status,
      canais: data?.channels?.length ?? 0,
      itens_musica: (data?.queue || []).filter(item => item.category === 'music').length,
      itens_efeitos: (data?.queue || []).filter(item => item.category === 'effects').length,
      efeitos_ativos: (data?.effect_states || []).filter(estado => estado.is_playing).length,
      musicas_com_url: (data?.queue || []).filter(item => item.category === 'music' && item.signed_url).length,
      efeitos_com_url: (data?.queue || []).filter(item => item.category === 'effects' && item.signed_url).length
    })

    let reproducaoDiretaPresente = false
      // Sincronização da reprodução direta nos dispositivos dos jogadores.
      if (tipo === 'player' && playerDiretoSala) {
        const { data: direto, error: erroDireto } = await supabase.rpc('get_room_direct_playback', {
          p_room_id: roomId,
          p_participant_id: participantId,
          p_session_token: token
        })

        if (erroDireto) throw erroDireto

        const estadoDireto = direto || {}
        reproducaoDiretaPresente = Boolean(
          estadoDireto.track_id && estadoDireto.signed_url
        )

        if (!estadoDireto.track_id || !estadoDireto.signed_url) {
          if (playerDiretoSala.src) encerrarPlayerDiretoSala()
        } else {
          if (playerDiretoSala.src !== estadoDireto.signed_url) {
            playerDiretoSala.pause()
            playerDiretoSala.src = estadoDireto.signed_url
            playerDiretoSala.load()
          }

          aplicarVolumeDiretoSala()
          const posicao = obterPosicaoSincronizada(estadoDireto)

          if (playerDiretoSala.readyState >= 1) {
            if (Math.abs(playerDiretoSala.currentTime - posicao) > 1.5) {
              const limite = Number.isFinite(playerDiretoSala.duration) && playerDiretoSala.duration > 0
                ? Math.max(0, playerDiretoSala.duration - 0.15)
                : posicao
              playerDiretoSala.currentTime = Math.min(posicao, limite)
            }

            if (estadoDireto.is_playing && playerDiretoSala.paused) {
              playerDiretoSala.play().catch(erro =>
                console.error('Erro ao iniciar reprodução direta:', erro)
              )
            } else if (!estadoDireto.is_playing && !playerDiretoSala.paused) {
              playerDiretoSala.pause()
            }
          }
        }
      }

      if (tipo === 'player' && playerMusicaFilaSala) {
        const canalMusica = (data.channels || []).find(
          canal => canal.category === 'music'
        )

        const itemMusica = (data.queue || []).find(item =>
          item.category === 'music' &&
          item.id === canalMusica?.current_item_id
        )

        if (reproducaoDiretaPresente) {
          if (!playerMusicaFilaSala.paused) playerMusicaFilaSala.pause()
        } else if (!canalMusica || !itemMusica?.signed_url) {
          encerrarPlayerMusicaFilaSala()
        } else {
          if (playerMusicaFilaSala.getAttribute('src') !== itemMusica.signed_url) {
            playerMusicaFilaSala.pause()
            playerMusicaFilaSala.src = itemMusica.signed_url
            playerMusicaFilaSala.load()
          }

          aplicarVolumeMusicaFilaSala()
          const posicaoMusica = obterPosicaoSincronizada(canalMusica)

          if (playerMusicaFilaSala.readyState >= 1) {
            if (Math.abs(playerMusicaFilaSala.currentTime - posicaoMusica) > 1.5) {
              const limite = Number.isFinite(playerMusicaFilaSala.duration) &&
                playerMusicaFilaSala.duration > 0
                ? Math.max(0, playerMusicaFilaSala.duration - 0.15)
                : posicaoMusica

              playerMusicaFilaSala.currentTime = Math.min(posicaoMusica, limite)
            }

            if (canalMusica.is_playing && playerMusicaFilaSala.paused) {
              playerMusicaFilaSala.play().catch(erro =>
                console.error('Erro ao iniciar música da fila:', erro)
              )
            } else if (!canalMusica.is_playing && !playerMusicaFilaSala.paused) {
              playerMusicaFilaSala.pause()
            }
          }
        }
      }

      const fila = (data.queue || []).filter(item => item.category === 'effects')
      const estados = data.effect_states || []
      const idsAtuais = new Set(fila.map(item => item.id))

      // Encerra players de efeitos que saíram da fila.
      for (const [id, player] of playersDeEfeitosSala) {
        if (!idsAtuais.has(id)) {
          player.pause()
          player.removeAttribute('src')
          player.load()
          playersDeEfeitosSala.delete(id)
        }
      }

      let ativos = 0

      for (const item of fila) {
        const estado = estados.find(s => s.queue_item_id === item.id) || {
          is_playing: false,
          position_ms: 0,
          volume: 100
        }

        let player = playersDeEfeitosSala.get(item.id)

        if (!player) {
          player = new Audio()
          player.preload = 'auto'
          playersDeEfeitosSala.set(item.id, player)
        }

        player.dataset.volumeIndividual = String(estado.volume ?? 100)
        player.loop = Boolean(estado.loop_enabled)

        if (item.signed_url && player.src !== item.signed_url) {
          player.pause()
          player.src = item.signed_url
          player.load()
        }

        if (!item.signed_url) continue

        let posicaoDesejada = obterPosicaoSincronizada(estado)
        if (estado.loop_enabled && player.readyState >= 1 &&
            Number.isFinite(player.duration) && player.duration > 0) {
          posicaoDesejada = posicaoDesejada % player.duration
        }

        if (estado.is_playing) {
          ativos++

          if (player.readyState >= 1) {
            if (Math.abs(player.currentTime - posicaoDesejada) > 1.25) {
              const limite = Number.isFinite(player.duration) && player.duration > 0
                ? Math.max(0, player.duration - 0.15)
                : posicaoDesejada
              player.currentTime = Math.min(posicaoDesejada, limite)
            }
          } else if (player.paused) {
            player.addEventListener('loadedmetadata', () => {
              if (salaEncerrada) return
              const limite = Number.isFinite(player.duration) && player.duration > 0
                ? Math.max(0, player.duration - 0.15)
                : posicaoDesejada
              player.currentTime = Math.min(posicaoDesejada, limite)
              aplicarVolumesEfeitos()
              player.play().catch(erro => console.error('Erro ao iniciar efeito:', erro))
            }, { once: true })
          }

          if (player.paused && player.readyState >= 1) {
            const limite = Number.isFinite(player.duration) && player.duration > 0
              ? Math.max(0, player.duration - 0.15)
              : posicaoDesejada
            player.currentTime = Math.min(posicaoDesejada, limite)
            aplicarVolumesEfeitos()
            player.play().catch(erro => console.error('Erro ao iniciar efeito:', erro))
          }
        } else {
          if (!player.paused) player.pause()

          if (player.readyState >= 1 &&
              Math.abs(player.currentTime - posicaoDesejada) > 1.25) {
            player.currentTime = Math.min(
              posicaoDesejada,
              Number.isFinite(player.duration) && player.duration > 0
                ? Math.max(0, player.duration - 0.15)
                : posicaoDesejada
            )
          }
        }
      }

      aplicarVolumesEfeitos()


      // Atualiza os controles individuais visíveis somente ao mestre.
      if (tipo === 'host') {
        const lista = document.querySelector('#room-effects-list')

        if (lista && !lista.contains(document.activeElement)) {
          const html = fila.length
            ? fila.map((item, indice) => {
                const estado = estados.find(s => s.queue_item_id === item.id) || {}
                const titulo = item.track_title || 'Efeito sonoro'
                const player = playersDeEfeitosSala.get(item.id)
                const duracao = player && Number.isFinite(player.duration) ? player.duration * 1000 : 0
                const posicao = obterPosicaoSincronizada(estado) * 1000
                const progresso = duracao > 0 ? Math.min(1000, Math.floor(posicao / duracao * 1000)) : 0
                const volume = Number(estado.volume ?? 100)
                const tocando = Boolean(estado.is_playing)

                return '<div class="room-effect-card" data-room-tab-effect="' + item.id + '">' +
                  '<div class="room-effect-heading"><div><strong>' +
                  (indice + 1) + '. ' + escaparHTML(titulo) +
                  '</strong><div class="library-track-source">EFEITO SONORO</div></div>' +
                  '<span class="room-effect-status">' + (tocando ? 'REPRODUZINDO' : 'PAUSADO') + '</span></div>' +
                  '<div class="room-effect-buttons">' +
                  '<button type="button" class="button button-secondary" data-room-tab-effect-action="' +
                  (tocando ? 'pause' : 'play') + '" data-effect-id="' + item.id + '">' +
                  (tocando ? 'PAUSAR' : 'REPRODUZIR') + '</button>' +
                  '<button type="button" class="button button-secondary" data-room-tab-effect-action="stop" data-effect-id="' +
                  item.id + '">PARAR</button>' +
                  '<button type="button" class="button button-secondary" data-room-tab-effect-loop="' +
                  item.id + '">' + (estado.loop_enabled ? 'LOOP: LIGADO' : 'LOOP: DESLIGADO') + '</button></div>' +
                  '<div class="room-effect-seek"><div class="room-effect-labels"><label>POSIÇÃO</label><span>' +
                  formatarTempoEfeito(posicao) + ' / ' + (duracao ? formatarTempoEfeito(duracao) : '--:--') +
                  '</span></div><input type="range" min="0" max="1000" step="1" value="' +
                  progresso + '" data-room-tab-effect-seek="' + item.id + '"></div>' +
                  '<div class="room-effect-volume"><div class="room-effect-labels"><label>VOLUME DO EFEITO</label>' +
                  '<span data-room-tab-effect-volume-value="' + item.id + '">' + volume +
                  '%</span></div><input type="range" min="0" max="100" step="1" value="' +
                  volume + '" data-room-tab-effect-volume="' + item.id + '"></div></div>'
              }).join('')
            : '<div class="room-panel-empty">Nenhum efeito enviado à mesa.</div>'

          lista.innerHTML = html
        }
      }

      const indicador = document.querySelector('#room-effects-status')
      if (indicador) {
        indicador.textContent = ativos === 0
          ? 'Nenhum efeito em reprodução.'
          : ativos + (ativos === 1
            ? ' efeito em reprodução.'
            : ' efeitos em reprodução.')
      }
    } catch (error) {
      console.error('Erro ao sincronizar efeitos:', error)
    } finally {
      sincronizacaoEmAndamento = false
    }
  }

  const controleVolumeLocalMusica = document.querySelector('#local-music-volume')
  if (controleVolumeLocalMusica) {
    controleVolumeLocalMusica.addEventListener('input', () => {
      aplicarVolumeDiretoSala()
      aplicarVolumeMusicaFilaSala()
    })
  }

  const controleVolumeLocalEfeitos = document.querySelector('#local-sfx-volume')
  if (controleVolumeLocalEfeitos) {
    controleVolumeLocalEfeitos.addEventListener('input', aplicarVolumesEfeitos)
  }

  const controleVolumeGeralEfeitos = document.querySelector('#master-sfx-volume')
  if (controleVolumeGeralEfeitos) {
    controleVolumeGeralEfeitos.addEventListener('input', () => {
      volumeGeralEfeitos = Number(controleVolumeGeralEfeitos.value)
      aplicarVolumesEfeitos()
    })
  }

  function encerrarPlayersDeEfeitos() {
    for (const player of playersDeEfeitosSala.values()) {
      player.pause()
      player.removeAttribute('src')
      player.load()
    }
    playersDeEfeitosSala.clear()
  }


  async function salvarVolumesGerais() {
    if (tipo !== 'host') return

    const musica = Number(document.querySelector('#master-music-volume').value)
    const efeitos = Number(document.querySelector('#master-sfx-volume').value)

    try {
      const { error } = await supabase.rpc('update_room_volumes', {
        p_room_id: roomId,
        p_music_volume: musica,
        p_sfx_volume: efeitos
      })

      if (error) throw error
      feedback.textContent = 'Volumes gerais atualizados.'
    } catch (error) {
      console.error('Erro ao salvar volumes gerais:', error)
      feedback.textContent = error.message || 'Não foi possível salvar os volumes.'
      await carregarVolumesGerais()
    }
  }

  async function carregarVolumesGerais() {
    try {
      const { data, error } = await supabase.rpc('get_room_volumes', {
        p_room_id: roomId,
        p_participant_id: tipo === 'player' ? participantId : null,
        p_session_token: tipo === 'player' ? token : null
      })

      if (error) throw error

      const volumes = Array.isArray(data) ? data[0] : data
      if (!volumes) throw new Error('Volumes da sala não encontrados.')
      volumeGeralMusica = Number(volumes.master_music_volume)
      aplicarVolumeDiretoSala()
      aplicarVolumeMusicaFilaSala()

      const musica = document.querySelector('#master-music-volume')
      const efeitos = document.querySelector('#master-sfx-volume')

      if (musica) {
        if (document.activeElement !== musica) musica.value = volumes.master_music_volume
        document.querySelector('#master-music-value').textContent =
          `${volumes.master_music_volume}%`
      }

      if (efeitos) {
        volumeGeralEfeitos = Number(volumes.master_sfx_volume)
        aplicarVolumesEfeitos()
        if (document.activeElement !== efeitos) efeitos.value = volumes.master_sfx_volume
        document.querySelector('#master-sfx-value').textContent =
          `${volumes.master_sfx_volume}%`
      }
    } catch (error) {
      console.error('Erro ao consultar volumes da sala:', error)
      feedback.textContent = error.message || 'Erro ao consultar volumes.'
    }
  }

  if (tipo === 'host') {
    for (const categoria of ['music', 'sfx']) {
      const controle = document.querySelector(`#master-${categoria}-volume`)
      const indicador = document.querySelector(`#master-${categoria}-value`)

      controle.addEventListener('input', () => {
        indicador.textContent = `${controle.value}%`
      })

      controle.addEventListener('change', salvarVolumesGerais)
    }
  }

  let volumePollingInterval = null
  let effectSyncInterval = null

  let pollingInterval = null
  let salaEncerrada = false

  async function atualizarSala() {
    participantes.textContent = 'Atualizando...'

    try {
      const { data, error } = await supabase.rpc('get_room_state', {
        p_room_id: roomId,
        p_host_token: null,
        p_participant_id: tipo === 'player' ? participantId : null,
        p_session_token: tipo === 'player' ? token : null
      })

      if (error) throw error

      const sala = Array.isArray(data) ? data[0] : data

      if (!sala || !sala.room_id) {
        throw new Error('O Supabase não retornou os dados da sala.')
      }

      if (statusDisplay) {
        statusDisplay.textContent =
          sala.status === 'closed' ? 'SALA ENCERRADA' :
          'SALA CONECTADA'
      }

      if (sala.status === 'closed') {
        salaEncerrada = true
        if (pollingInterval) clearInterval(pollingInterval)
        pollingInterval = null
      }

      const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, caractere => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[caractere])

      document.querySelector('#room-name-display').textContent = sala.name
      document.querySelector('#room-code-display').textContent = sala.invite_code
      document.querySelector('#room-description').textContent =
        sala.status === 'closed' ? 'Esta sala foi encerrada pelo mestre.' :
        sala.is_host ? 'Você está conectado como mestre desta sala.' :
        'Você está conectado como participante desta sala.'

      if (!sala.participants || sala.participants.length === 0) {
        participantes.textContent = 'Nenhum jogador entrou ainda.'
      } else {
        participantes.innerHTML = sala.participants.map(p => `
          <div class="room-participant">
            <span>${escapar(p.nickname)}</span>
            <span>${p.connected ? 'CONECTADO' : 'DESCONECTADO'}</span>
          </div>
        `).join('')
      }

      feedback.textContent = 'Sala atualizada.'
    } catch (error) {
      console.error('Erro ao carregar sala:', error)
      participantes.textContent = 'Não foi possível carregar os participantes.'
      feedback.textContent = error.message || 'Erro ao consultar a sala.'
    }
  }

  document.querySelector('#copy-room-code').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('#room-code-display').textContent)
      feedback.textContent = 'Código copiado!'
    } catch {
      feedback.textContent = 'Não foi possível copiar o código.'
    }
  })

  let heartbeatInterval = null
  let heartbeatEmAndamento = false

  async function enviarHeartbeat() {
    if (heartbeatEmAndamento) return null

    heartbeatEmAndamento = true

    try {
      const { data, error } = await supabase.rpc('host_heartbeat', {
        p_room_id: roomId
      })

      if (error) throw error

      if (data === false) {
        if (heartbeatInterval) clearInterval(heartbeatInterval)
        heartbeatInterval = null
        feedback.textContent = 'Esta sala foi encerrada.'
        return false
      }

      return true
    } catch (error) {
      console.error('Erro no sinal de presença do mestre:', error)
      return null
    } finally {
      heartbeatEmAndamento = false
    }
  }

  if (tipo === 'host') {
    const resultadoHeartbeat = await enviarHeartbeat()

    if (resultadoHeartbeat !== false) {
      heartbeatInterval = setInterval(enviarHeartbeat, 20000)
    }
  }

  document.querySelector('#refresh-room').addEventListener('click', atualizarSala)

  document.querySelector('#leave-room-view').addEventListener('click', () => {
    if (heartbeatInterval) clearInterval(heartbeatInterval)
    if (pollingInterval) clearInterval(pollingInterval)
    if (volumePollingInterval) clearInterval(volumePollingInterval)
    if (effectSyncInterval) clearInterval(effectSyncInterval)
    encerrarPlayersDeEfeitos()
    encerrarPlayerDiretoSala()
    encerrarPlayerMusicaFilaSala()
    mostrarInicio()
  })

  window.addEventListener('pagehide', () => {
    if (heartbeatInterval) clearInterval(heartbeatInterval)
    if (pollingInterval) clearInterval(pollingInterval)
    if (volumePollingInterval) clearInterval(volumePollingInterval)
    if (effectSyncInterval) clearInterval(effectSyncInterval)
    encerrarPlayersDeEfeitos()
    encerrarPlayerDiretoSala()
    encerrarPlayerMusicaFilaSala()
  }, { once: true })

  await atualizarSala()
  await carregarVolumesGerais()
  await sincronizarEfeitosDaSala()
  if (!salaEncerrada) {
    effectSyncInterval = setInterval(sincronizarEfeitosDaSala, 1000)
    volumePollingInterval = setInterval(carregarVolumesGerais, 5000)
  }

  if (tipo === 'player' && !salaEncerrada) {
    pollingInterval = setInterval(atualizarSala, 5000)
  }
}

mostrarInicio()

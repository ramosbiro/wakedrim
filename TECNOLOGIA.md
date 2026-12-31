# Wakedrim: tecnologia

[English](./TECHNOLOGY.md) · [Voltar ao README](./README.md)

O Wakedrim é um despertador para celulares Android, com um aplicativo complementar para relógios Wear OS. O difícil não é desenhar um relógio. É tocar no minuto certo em um sistema que suspende aplicativos para economizar bateria, pode reiniciar sozinho de madrugada e mantém os dados criptografados até o primeiro desbloqueio. O código do aplicativo é fechado. Por isso, esta página descreve a arquitetura e as decisões, sem trechos de código.

## Stack

| Camada | Tecnologia | Por que foi escolhida |
|---|---|---|
| Regras e telas | Kotlin Multiplatform, Compose Multiplatform, Material 3 | As regras de horário e a interface ficam em um módulo que não importa APIs do Android |
| Datas e fusos | kotlinx-datetime | Calcula o próximo toque pela data do calendário e pelo fuso, inclusive no horário de verão |
| Dados | kotlinx-serialization (JSON) e arquivos atômicos | Um só documento legível, simples de copiar e de manter compatível entre versões |
| Estado reativo | kotlinx-coroutines (StateFlow) | As telas acompanham os dados sem atualização manual |
| Toque | AlarmManager, serviço em primeiro plano, notificação de tela cheia | São os mecanismos do próprio sistema para despertadores |
| Widgets | AppWidget e RemoteViews | O sistema desenha e avança os relógios, sem manter o aplicativo em execução |
| Relógio | Wear OS e Wearable Data Layer | O estado fica guardado e é entregue quando a conexão volta |
| Previsão do tempo | Pequeno serviço em JavaScript no Cloudflare Workers | Guarda as respostas e evita que o celular consulte a fonte diretamente |
| Ferramentas | Gradle, scripts em Python e Bash | Geram traduções, sons e histórico de versões, e publicam a versão |

## Arquitetura

```mermaid
flowchart TD
    UI["Telas comuns (Compose)"] --> Store["Armazenamento único de dados"]
    Rules["Regras comuns: próximo toque, grupos, lixeira"] --> Store
    Store --> Sched["Agendador"]
    Sched --> AM["AlarmManager do Android"]
    AM --> Ring["Serviço de toque"]
    Boot["Reinício, mudança de hora ou de fuso"] --> Sched
    Ring --> Lock["Tela por cima do bloqueio"]
    Ring --> Watch["Aplicativo Wear OS"]
    Watch -->|"Adiar ou Parar"| Ring
    Store --> Widgets["Widgets da tela inicial"]
    Server["Serviço de previsão"] --> Lock
    MET["MET Norway"] --> Server
```

O módulo comum reúne o modelo de dados, as funções puras que o transformam e quase todas as telas. O módulo Android reúne o que depende do sistema: agendamento, som, notificações, widgets, backup e atualização. O aplicativo do relógio é um módulo separado e pequeno, com telas nativas e sem Compose.

Toda alteração passa por um único caminho de escrita. Ele grava o documento, recalcula todos os agendamentos e redesenha os widgets. Assim, nenhuma tela consegue mudar um alarme e esquecer de reagendá-lo.

## Decisões de engenharia

### 1. Um agendamento no sistema para cada alarme
- **Problema:** com um só agendamento para "o próximo alarme", uma falha silencia todos.
- **Solução:** cada alarme tem o próprio registro no AlarmManager, do tipo despertador, que não é adiado pela economia de bateria. Sonecas, avisos prévios e timers são tratados à parte.
- **Consequência:** a falha de um alarme não afeta os demais, e o sistema mostra o ícone de alarme na barra de status.

### 2. Tocar antes do primeiro desbloqueio
- **Problema:** depois de reiniciar, os dados comuns dos aplicativos ficam criptografados até a pessoa digitar a senha. Um despertador que dependa deles fica mudo.
- **Solução:** alarmes, preferências e a última previsão ficam na área protegida pelo aparelho, e os componentes do toque podem iniciar antes do desbloqueio.
- **Consequência:** os alarmes são reagendados assim que o sistema inicia. O que venceu há menos de 20 minutos toca em seguida. O mais antigo vira aviso de alarme perdido.

### 3. Som com alternativa
- **Problema:** a música escolhida pode ter sido apagada, ou o volume de alarme pode estar em zero.
- **Solução:** o reprodutor tenta o som escolhido, depois um som do aplicativo e, por fim, o toque do sistema. O serviço define o próprio volume de alarme e devolve o anterior ao terminar.
- **Consequência:** um arquivo ausente não resulta em alarme mudo. Durante uma ligação, o volume cai para o nível mínimo.

### 4. O celular decide, o relógio pede
- **Problema:** dois aparelhos tocando ao mesmo tempo podem divergir, e a conexão entre eles pode cair.
- **Solução:** o celular publica um único item de estado: tocando ou não, e o próximo alarme. O relógio apenas mostra esse estado e envia dois pedidos, Adiar e Parar. Um estado antigo de toque perde a validade no relógio.
- **Consequência:** quando a conexão volta, o relógio recebe o estado atual e para de vibrar por um alarme já encerrado.

### 5. Backup que volta pronto para tocar
- **Problema:** o Android descarta todo o backup do aplicativo que passa do limite de tamanho, e dados restaurados não agendam alarmes sozinhos.
- **Solução:** os alarmes vão sempre primeiro, e as fotos entram só até uma cota abaixo do limite. Ao fim da restauração, o aplicativo agenda tudo.
- **Consequência:** os alarmes voltam no celular novo sem que seja preciso abrir o aplicativo antes.

### 6. Traduções conferidas por um gerador
- **Problema:** com 52 idiomas, um texto ausente ou um marcador perdido passa despercebido com facilidade.
- **Solução:** cada idioma é um arquivo de texto. Um script compara chaves e marcadores com o original, para em qualquer diferença e gera as tabelas do aplicativo e os textos do sistema. Datas, dias da semana e unidades vêm dos dados do próprio Android.
- **Consequência:** nenhuma versão sai com idioma incompleto. Árabe, hebraico, persa e urdu usam a tela da direita para a esquerda.

### 7. Widgets que não ocupam o aplicativo
- **Problema:** atualizar um relógio a cada minuto pelo aplicativo gastaria bateria e poderia atrasar.
- **Solução:** a hora e a contagem usam os componentes de relógio do sistema. O aplicativo só redesenha o widget quando muda um alarme, o tamanho ou o estilo. O estilo é guardado por widget.
- **Consequência:** os relógios avançam sozinhos, e dois widgets do mesmo tipo podem ter aparências diferentes.

## Números

Contados no código-fonte da versão 0.15.0.

| Item | Valor | O que foi contado |
|---|---|---|
| Testes automatizados | 44 | Funções de teste do módulo comum |
| Idiomas | 52 | Arquivos de tradução |
| Textos por idioma | 314 | Entradas de cada arquivo, exceto o nome do idioma |
| Sons próprios | 26 | Arquivos de áudio sintetizados por script |
| Tipos de widget | 6 | Grupo, próximo alarme, digital, vertical, analógico e mundial |
| Kotlin escrito à mão | cerca de 4.600 linhas | Todos os módulos, sem testes nem arquivos gerados |
| Código comum | cerca de 68% | Parte dessas linhas que fica no módulo comum |
| Instalador do celular | 3,9 MB | Tamanho publicado da versão 0.15.0 |

## Qualidade e publicação

- Os 44 testes cobrem próximo toque, horário de verão, alarmes pulados, grupos, lixeira, timers, cronômetro programado, escolha do idioma e leitura de dados de versões antigas.
- Um script executa os testes, compila os dois instaladores, confere versão e assinatura e prepara a publicação. Um fluxo do GitHub Actions cria a versão com os arquivos.
- Os testes rodam no script de publicação, não em um serviço de integração contínua.
- O script baixa os arquivos publicados e compara o SHA-256. Só depois atualiza o arquivo de versão que os celulares consultam.
- O aplicativo lê esse arquivo, baixa o instalador, confere o tamanho e o SHA-256 e o entrega ao instalador do Android, que também verifica a assinatura.
- A partir do Android 12, a atualização pode ser instalada sem pergunta. Ela nunca começa com um alarme tocando ou a menos de 3 minutos de um toque.

## Privacidade e segurança

Não há anúncios, cadastro nem ferramentas de análise de uso. Os alarmes ficam no aparelho, no backup do Android e nos arquivos que a pessoa exporta.

| O que usa a rede | O que é enviado |
|---|---|
| Consulta de versão | Um pedido ao GitHub, sem dados dos alarmes |
| Previsão do tempo, só com região escolhida | Coordenadas arredondadas para duas casas decimais, cerca de 1 km |
| Busca de cidade e nome do lugar | O texto digitado ou a localização vai ao serviço de geocodificação do Android no aparelho |
| Relógio | O estado do toque e o próximo alarme, pela conexão do Wear OS |

O serviço de previsão guarda respostas por região arredondada, sem registrar quem pediu. O registro de acessos da plataforma está desligado.

| Permissão principal | Motivo |
|---|---|
| Alarme exato | Tocar no minuto marcado |
| Notificação de tela cheia | Mostrar o alarme por cima do bloqueio |
| Iniciar com o sistema | Reagendar depois de reiniciar |
| Serviço em primeiro plano | Manter o som e o cronômetro programado em execução |
| Exibir sobre outros aplicativos | Abrir a tela cheia com o celular em uso, se a pessoa escolher |
| Localização aproximada | Opcional, só para escolher a região da previsão |
| Instalar pacotes | Só na versão baixada do site, para a própria atualização |

## Limites conhecidos

- O aplicativo está em fase beta. O do relógio também está em beta e depende do celular.
- Com o celular desligado, nenhum aplicativo consegue tocar. O alarme é tratado quando o celular liga.
- Um aplicativo parado à força só volta a tocar depois de ser aberto. É uma regra do Android.
- Se o sistema negar alarmes exatos, o aplicativo usa um agendamento aproximado, e a tela "Vai tocar?" mostra o problema.
- O módulo comum foi preparado para o iPhone, mas hoje só o alvo Android é compilado.
- Não há sincronização de alarmes entre dois celulares. O backup apenas os restaura.

## Licença e créditos

© 2026 Leandro Ramos. Todos os direitos reservados. O código-fonte do aplicativo não é público.

- Kotlin, Compose Multiplatform, kotlinx e AndroidX: licença Apache 2.0.
- Google Play services (Wearable): usado na conexão com o relógio.
- Dados do tempo: [MET Norway](https://www.met.no/), CC BY 4.0.
- Sons e desenhos: feitos para o Wakedrim. Os sons são sintetizados por código, sem gravações de terceiros.
- Fonte do site: Jost, [SIL Open Font License 1.1](docs/fontes).

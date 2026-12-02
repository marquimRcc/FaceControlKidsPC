# Como acessar o Controle Remoto no celular usando o DNS `family.adguard-dns.com`

Quando o celular utiliza o DNS privado **`family.adguard-dns.com`** (AdGuard Family DNS), a URL padrão por nome mDNS (`http://controle-remoto-pckids.local:8765/remote`) pode falhar com erro de DNS (`NXDOMAIN` / site não encontrado), porque consultas encaminhadas ao servidor DNS externo não resolvem nomes `.local` da rede Wi-Fi doméstica.

---

## Solução recomendada (mantendo o `family.adguard-dns.com` ativo)

Use o endereço por **IP local direto**, pois endereços IPv4 numéricos **não passam por consulta DNS**:

```text
http://<IP_LOCAL_DO_PC>:8765/remote
```

### Passo a passo no PC e no celular

1. **Descubra a URL por IP no SafePCKids (no PC):**
   - Abra o painel do SafePCKids e clique em **Controle Remoto (Celular)**.
   - Logo abaixo do campo principal (`controle-remoto-pckids.local`), copie o endereço exibido em **"Alternativa por IP atual:"** (exemplo: `http://192.168.1.50:8765/remote`).
2. **Garanta que celular e PC estão no mesmo Wi-Fi.**
3. **Salve como atalho na tela inicial do celular (recomendado):**
   - **Android (Chrome):** abra `http://<IP_LOCAL_DO_PC>:8765/remote` → menu `⋮` → **Adicionar à tela inicial**.
   - **iPhone (Safari):** abra `http://<IP_LOCAL_DO_PC>:8765/remote` → botão **Compartilhar** → **Adicionar à Tela de Início**.

> **Dica para o IP não mudar:** no roteador Wi-Fi, configure uma **Reserva de DHCP (IP estático)** para o endereço MAC do PC. Assim, o atalho salvo no celular funcionará sempre com o mesmo IP.

---

## Pré-requisitos de rede no Windows

Se a página por IP não carregar mesmo na mesma rede Wi-Fi:

1. **Perfil de rede como Privada:** no Windows, a rede Wi-Fi/Ethernet deve estar configurada como **Rede Privada** (não Pública), pois as regras de firewall do instalador (`SafePCKids_Remote_Control_HTTP` na porta TCP `8765` e `SafePCKids_Remote_Control_mDNS` na porta UDP `5353`) permitem tráfego apenas no perfil `Private`.
2. **Isolamento de clientes Wi-Fi (AP Isolation):** desative caso esteja ativo no roteador ou se o celular estiver na rede **Wi-Fi de Visitantes**.

---

## Alternativa caso queira usar `controle-remoto-pckids.local`

Se preferir usar o nome `.local` em vez do IP:

- **No Chrome do celular:** vá em **Configurações → Privacidade e segurança → Usar DNS seguro** e desative ou mude para **Usar provedor de serviços atual** (o DNS seguro próprio do navegador costuma enviar `.local` para fora da rede).
- **No Android:** em **Configurações → Rede e internet → DNS privado**, o modo com `family.adguard-dns.com` pode impedir `.local` em alguns aparelhos/versões; nesse caso, usar o **IP direto** continua sendo a opção mais confiável sem perder a proteção do AdGuard Family.

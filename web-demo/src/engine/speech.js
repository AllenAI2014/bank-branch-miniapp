/**
 * 语音录入引擎
 * 优先调用浏览器原生 Web Speech API (zh-CN) 进行实时听写；
 * 若当前环境（如微信内置浏览器或无麦克风电脑）不支持或被拒，则提供流畅的语音情景演示兜底，确保随时可完整展示语音交互。
 */

export const VOICE_DEMO_SCCRIPTS = [
  {
    tag: '员工外出',
    type: 'wc',
    text: '明天下午3点到4点半去财富广场20楼拜访客户张总，走路去，找王主任审批'
  },
  {
    tag: '物料申领',
    type: 'mr',
    text: '申领3箱A4打印纸和2盒黑色签字笔，预估350元，网点日常办公用，加急'
  },
  {
    tag: '设备报修',
    type: 'dr',
    text: '大厅叫号机黑屏无法取号，重启无效，影响全网点业务，特急立即处理'
  },
  {
    tag: '印章外带',
    type: 'seal',
    text: '明天外带合同专用章去高新科技园签约，当天归还，请周行长审批'
  },
  {
    tag: '行内协助',
    type: 'ia',
    text: '需要信息技术部帮忙排查大厅POS机连不上网的问题，紧急，希望明天完成'
  },
  {
    tag: '客户投诉',
    type: 'cc',
    text: '客户赵先生投诉营业大厅等待时间过长，联系电话13800138999，一般等级，请张主管受理'
  },
  {
    tag: '应急报告',
    type: 'em',
    text: '网点突发停电影响部分柜面办理，事件等级较大，已启动应急照明并安抚客户，上报周行长'
  }
];

export function isWebSpeechSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createVoiceSession({ onInterim, onFinal, onError, onEnd }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    return {
      supported: false,
      start() {},
      stop() {}
    };
  }

  let recognition = null;
  let active = false;
  let finalBuffer = '';

  return {
    supported: true,
    start() {
      if (active) return;
      finalBuffer = '';
      recognition = new SR();
      recognition.lang = 'zh-CN';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        active = true;
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalBuffer += transcript;
          } else {
            interim += transcript;
          }
        }
        onInterim?.(finalBuffer + interim);
      };

      recognition.onerror = (e) => {
        active = false;
        onError?.(e.error || 'audio-error');
      };

      recognition.onend = () => {
        active = false;
        if (finalBuffer.trim()) {
          onFinal?.(finalBuffer.trim());
        }
        onEnd?.(finalBuffer.trim());
      };

      try {
        recognition.start();
      } catch {
        active = false;
        onError?.('start-failed');
      }
    },
    stop() {
      if (recognition && active) {
        try {
          recognition.stop();
        } catch {
          // 忽略重复停止
        }
      }
      active = false;
    }
  };
}

import { I18nManager, TextStyle, ViewStyle } from 'react-native';

/**
 * يساعد في الحفاظ على اتجاه عربي صحيح (RTL) سواء كان نظام الهاتف عربياً أو إنجليزياً،
 * دون الحاجة لإعادة تشغيل التطبيق أو حدوث انعكاس مزدوج.
 */
export const IS_NATIVE_RTL = I18nManager.isRTL;

export const RTL_ROW: ViewStyle = {
  flexDirection: IS_NATIVE_RTL ? 'row' : 'row-reverse',
};

export const RTL_TEXT: TextStyle = {
  textAlign: IS_NATIVE_RTL ? 'left' : 'right',
  writingDirection: 'rtl',
};

export const RTL_ALIGN_START: ViewStyle = {
  alignItems: IS_NATIVE_RTL ? 'flex-start' : 'flex-end',
};

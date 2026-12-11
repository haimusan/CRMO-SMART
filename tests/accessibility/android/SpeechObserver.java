package il.crmo.readercheck;
import android.speech.tts.*;
import android.media.AudioFormat;
import android.util.Log;
public class SpeechObserver extends TextToSpeechService {
    @Override protected int onIsLanguageAvailable(String lang,String country,String variant) { return TextToSpeech.LANG_AVAILABLE; }
    @Override protected String[] onGetLanguage() { return new String[]{"heb","ISR",""}; }
    @Override protected int onLoadLanguage(String lang,String country,String variant) { return TextToSpeech.LANG_AVAILABLE; }
    @Override protected void onStop() { }
    @Override protected void onSynthesizeText(SynthesisRequest request,SynthesisCallback output) {
        Log.i("CRMOReaderSpeech",request.getCharSequenceText().toString());
        output.start(16000,AudioFormat.ENCODING_PCM_16BIT,1);
        byte[] buffer=new byte[320];output.audioAvailable(buffer,0,buffer.length);output.done();
    }
}

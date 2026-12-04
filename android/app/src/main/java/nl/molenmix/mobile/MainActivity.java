package nl.molenmix.mobile;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle savedInstanceState) { registerPlugin(MolenMixNativePlugin.class); super.onCreate(savedInstanceState); }
}

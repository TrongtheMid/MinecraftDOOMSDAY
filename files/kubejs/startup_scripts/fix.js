// priority: 0

// Visit the wiki for more info - https://kubejs.com/

// made by blueversal

if (Platform.isClientEnvironment()) {
  ForgeEvents.onEvent('net.minecraftforge.client.event.ScreenEvent$Opening', event => {
    let screen = event.getNewScreen()
    if (screen && screen.getClass().getName() === 'com.skydude.dacextras.CustomClassGUIScreen') {
      Java.loadClass('com.skydude.dacextras.dacextras').TEMPCLASS_ID = screen.getMenu().getClassId()
    }
  })
}
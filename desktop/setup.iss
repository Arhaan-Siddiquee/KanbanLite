[Setup]
AppId=KanbanLiteDesktop
AppName=KanbanLite
AppVersion=1.0.{#GetEnv('GITHUB_RUN_NUMBER')}
AppPublisher=Arhaan Siddiquee
AppPublisherURL=https://github.com/Arhaan-Siddiquee/KanbanLite
DefaultDirName={localappdata}\Programs\KanbanLite
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.17763
OutputDir=dist
OutputBaseFilename=KanbanLite-Setup-x64
SetupIconFile=app.ico
UninstallDisplayIcon={app}\KanbanLite.exe
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
DisableProgramGroupPage=yes
[Files]
Source: "bin\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{userprograms}\KanbanLite"; Filename: "{app}\KanbanLite.exe"
[Run]
Filename: "{app}\KanbanLite.exe"; Description: "Open KanbanLite"; Flags: nowait postinstall skipifsilent

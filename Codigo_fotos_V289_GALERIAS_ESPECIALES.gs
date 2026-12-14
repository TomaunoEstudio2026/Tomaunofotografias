/**
 * TOMAUNO - VISOR DE VENTAS PARA VERCEL
 * Backend con Apps Script + Google Drive + Google Sheets.
 */
/* V244 (resumen):
 *  - Vista previa segura de cada galería para WhatsApp (specialGalleryPreview) y portada siempre guardada. Castings con portada e Instagram.
 */
/* V243 (resumen):
 *  - Avisos de subidas nuevas por galería (specialUploadUnread devuelve galleries[]), con “visto” por galería y poda de registros viejos.
 */
/* V242 (resumen):
 *  - Opciones por galería: “subida rápida” (solo nombre) y “galería para modelos” (edad, altura, medidas, localidad, agencia, experiencia).
 *  - El ADM recibe el WhatsApp de cada autor y el perfil de las modelos. Descargas por link directo se cuentan con countSpecialDownloads.
 */
/* V241 (resumen):
 *  - El número de fotos de cada galería (incluidas las de carpetas de Drive y links externos) se guarda en la hoja y se muestra siempre.
 *  - Las galerías ocultas ya no consumen tiempo en la lista pública. Eliminar una galería también limpia etiquetas, contactos y descargas.
 *  - El ADM puede corregir nombre / Instagram / WhatsApp de un fotógrafo y se actualiza en todas sus fotos (updateSpecialPhotographer).
 */
/* V240 (resumen):
 *  - La lista pública de galerías se guarda en memoria 120 s y no recorre carpetas de Drive en vivo (carga mucho más rápida).
 *  - Contador de visitas por galería (una por visitante cada 6 h).  - Fotos subidas por terceros pueden quedar PENDIENTES hasta que el ADM las apruebe.
 *  - ADM: elegir portada (setSpecialCover), avisos (specialAlerts), teléfonos de fotógrafos (specialPhotographers).
 *  - Roles nuevos: lugar, instituto, profesor, asistente.  - "Mostrar votos" también en galerías privadas.
 */
/* V239 (resumen de esta versión):
 *  - El administrador puede subir fotos aunque las subidas estén cerradas al público (y sin clave de carga).
 *  - Créditos de la galería: hasta 4000 caracteres. La hoja se asegura de tener todas las columnas necesarias.
 *  - Toda respuesta informa serverVersion (la web avisa si el .gs publicado está desactualizado).
 *  - Contador de fotos del panel ADM usa lectura fresca (60 s) en vez de la de 15 min.
 *  - Aprobar/rechazar etiquetas usa el campo "decision" (antes chocaba con el campo "action").
 */
/* V239 - Etiquetas de personas (con aprobación opcional, hasta 12 por foto) y "Soy yo!" (contactos privados del ADM). Hojas nuevas: GaleriasEspecialesEtiquetas_Tomauno y GaleriasEspecialesContactos_Tomauno (se crean solas). */
/* V238 - Galerías especiales:
 *  - Fotos que están en la carpeta de Drive (la propia de la galería o la externa) ahora cuentan votos, reacciones, descargas y premios (antes quedaban siempre en 0).
 *  - La carpeta propia de la galería se lee sola: lo que se arrastra a mano a Drive aparece en la web (memoria de 60 s; refresh=1 la salta).
 *  - Sin duplicados entre fotos registradas y fotos de carpeta; se pueden ocultar también las de carpeta.
 *  - uploadKeyRequired (la web sabe si pedir clave de carga) y credits (créditos/participantes de la galería).
 */
/* V237 - specialObj devuelve accessPassword (solo admin). */
/* V235 (sobre V213) - Galerías especiales:
 *  - Premios: se escribían en las columnas 22-24 (pisaban "ResultsRevealed" y se mostraban corridos); ahora 23-25. setSpecialAward acepta clear:true.
 *  - Reacciones: ahora alternan (tocar de nuevo la quita), se validan sin recorrer Drive, devuelven contadores y
 *    specialGalleryPhotos devuelve p.mine con las reacciones del visitante (reactionToken) para dejarlas marcadas.
 *  - Votos: validación liviana con LockService; el ADM puede votar/quitar voto en galerías privadas.
 *  - Descarga: se valida en el servidor (allowDownload) y ya no depende de que la galería sea pública.
 *  - Se eliminaron 23 funciones de versiones anteriores (V179-V190) que ya nadie llamaba.
 */
var ROOT_FOLDER_ID = "1KVOGHJWK-xT3nmSvNuN9YH8EyFTWgXW4";
var SS_ID = "1rIyOYIw2m1LmWoEfinNYjGG3Sb8mOD6tN1g2RM-VYvc";
var MI_WHATSAPP = "5493764354522";
var AUTO_SHARE_IMAGES = true;

function doGet(e) {
  var _a=(e&&e.parameter&&e.parameter.action)?String(e.parameter.action):'';
  SP_SS_=null;SP_MEMO_=null;SP_ENS_={};
  if(_a==='specialStamp')return json_({success:true,stamp:spStampGet_(),serverVersion:SP_SERVER_VERSION_});
  if(/^(specialAlerts|specialGalleries|specialGalleryPhotos|specialCastings)$/.test(_a))SP_MEMO_={};
  try{return doGetCore_(e);}finally{SP_MEMO_=null;if(_a==='specialPhotoDownload'||(_a==='specialGalleryPhotos'&&SP_FORCE_REFRESH_))spStampBump_();}
}
function doGetCore_(e) {
  SP_FORCE_REFRESH_=String((e&&e.parameter&&e.parameter.refresh)||'')==='1';
  try {
    var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : "events";
    if (action === "albumPreviewV275") return json_(albumPreviewV275_(e.parameter.id));
    if (action === "events") return json_(spEventsCachedV268_());
    if (action === "eventsAdmin") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); var _ev265=getEvents_(true); try{spSeedLiveV265_(_ev265);}catch(_e1){} try{spAutoCleanV265_(_ev265);}catch(_e2){} return json_(_ev265); }
    if (action === "albumVisibilityState") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getAlbumVisibilityState_(e.parameter.bridgeId)); }
    if (action === "albumConfig") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getAlbumAdvancedConfig_(e.parameter.bridgeId)); }
    if (action === "albumDownloadState") return json_(getAlbumDownloadStateV125_(e.parameter.bridgeId));
    if (action === "albumByIdV259") return json_(albumByIdV259_(e.parameter.id));
    if (action === "albumPreviewV259") return json_(albumPreviewV259_(e.parameter.id));
    if (action === "albumByIdV259") return json_(albumByIdV259_(e.parameter.id));
    if (action === "albumPreviewV259") return json_(albumPreviewV259_(e.parameter.id));
    if (action === "externalSummary") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getExternalSummaryV109_()); }
    if (action === "albumGroups") return json_(getAlbumGroups_());
    if (action === "visitStats") return json_(getVisitStatsV110_());
    if (action === "talentsAdmin") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getTalentsAdminV115_()); }
    if (action === "reactionCounts") return json_(getReactionCountsV117_(e.parameter.bridgeId, e.parameter.photoId));
    if (action === "communityPhotos") return json_(getCommunityPhotosV137_(false));
    if (action === "communityVideos") return json_(getCommunityVideosV154_(false));
    if (action === "communityPhotoImage") return json_(getCommunityPhotoImageV145_(e.parameter.photoId));
    if (action === "communityPhotosAdmin") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getCommunityPhotosV137_(true)); }
    if (action === "communityShareStats") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getCommunityShareStatsV148_()); }
    if (action === "specialCardsConfig") return json_(getSpecialCardsConfigV139_());
    if (action === "photos") {
      var folderId = e.parameter.folderId;
      if (!folderId) throw new Error("Falta folderId");
      var offset = Number(e.parameter.offset || 0);
      var limit = Number(e.parameter.limit || 100);
      if (e.parameter.paged === "1" || e.parameter.offset || e.parameter.limit) {
        return json_(getPhotosPaged_(folderId, offset, limit));
      }
      return json_({ success: true, photos: getPhotos_(folderId) });
    }
    if (action === "orders") {
      if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido");
      var _or265=getOrders_();try{spFlagGoneV265_(_or265);}catch(_e3){}
      return json_({ success: true, orders: _or265 });
    }
    if (action === "deleteOrder") {
      if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido");
      return json_(deleteOrder_({ row: e.parameter.row }));
    }
    if (action === "download") {
      var folderIdD = e.parameter.folderId || "";
      var code = e.parameter.code || "";
      if (!code) throw new Error("Falta clave");
      var photographerAccess = getPhotographerAccessV201_(code);
      if (photographerAccess) return json_(getPhotographerPanelV201_(code, ""));
      if (folderIdD) return json_({ success: true, files: getDownloadFiles_(folderIdD, code) });
      return json_({ success: true, files: getDownloadFilesByCode_(code) });
    }
    if (action === "specialUploadUnread") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getSpecialUploadUnreadV243_(e.parameter.usuario || "ADM")); }
    if (action === "specialGalleries") { if (e.parameter.admin === "1" && (e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getSpecialGalleriesV191_(e.parameter.admin === "1")); }
    if (action === "specialModelDirV270") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(spDirCachedV270_()); }
    if (action === "specialProAgendaV269") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(spProAgendaV269_()); }
    if (action === "specialModelPhotosV274") return json_(spModelPhotosV274_(e.parameter));
    if (action === "specialAgenciesV279") return json_(spAgenciesV279_());
    if (action === "specialMarksPublicV274") return json_(spMarksPublicV274_(e.parameter));
    if (action === "specialMarksV268") { if (!spMkAuthV279_(e.parameter, e.parameter.id || e.parameter.galleryId)) throw new Error("Clave incorrecta"); return json_(spMarksListV274_(e.parameter.id || e.parameter.galleryId)); }
    if (action === "specialGalleryById") return json_(getSpecialGalleryByIdV191_(e.parameter.id, e.parameter.password || "", e.parameter.pin || ""));
    if (action === "specialAlerts") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(spAlertsCachedV258_()); }
    if (action === "specialPhotographers") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(specialPhotographersV240_(e.parameter.id)); }
    if (action === "specialGalleryPreview") return json_(getSpecialGalleryPreviewV244_(e.parameter.id));
    if (action === "specialRemovals") return json_(getSpecialRemovalsV244_(e.parameter));
    if (action === "specialCastings") return json_(getSpecialCastingsV243_(e.parameter));
    if (action === "castingReviewInfoV284") return json_(castingReviewInfoV284_(e.parameter));
    if (action === "modelReviewsV284") return json_(modelReviewsV284_(e.parameter));
    if (action === "newFacesV288") return json_(newFacesV288_(e.parameter));
    if (action === "sharedModelV287") return json_(sharedModelV287_(e.parameter));
    if (action === "servicesV286") return json_({success:true,text:String(PropertiesService.getScriptProperties().getProperty("SP_SERVICES_V286")||"")});
    if (action === "reviewsSummaryV285") return json_(reviewsSummaryV285_(e.parameter));
    if (action === "adminReviewsV284") return json_(adminReviewsV284_(e.parameter));
    if (action === "castingCover") return json_(getCastingCoverV246_(e.parameter));
    if (action === "castingPreview") return json_(getCastingPreviewV247_(e.parameter));
    if (action === "driveCheck") return json_(spDriveCheckV255_(e.parameter));
    if (action === "specialCastingPro") return json_(getCastingProViewV243_(e.parameter));
    if (action === "specialCastingPanel") return json_(spCastingPanelCachedV258d_(e.parameter));
    if (action === "modelMsgThread") return json_(modelMsgThreadV260_(e.parameter));
    if (action === "modelMsgAdmin") return json_(modelMsgAdminV260_(e.parameter));
    if (action === "modelMsgCount") return json_(modelMsgCountV260_(e.parameter));
    if (action === "modelMsgInbox") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(modelMsgInboxV260_(e.parameter)); }
    if (action === "specialTagInbox") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(specialTagInboxV239_(e.parameter.id)); }
    if (action === "specialLeads") { if ((e.parameter.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(specialLeadsV239_(e.parameter.id)); }
    if (action === "specialGalleryPhotos") { var _spr=spPhotosRouteV258_(e.parameter); if (String(e.parameter.view || "") === "1" && String(e.parameter.pin || "") !== "3233") spCountViewV240_(e.parameter.id, e.parameter.reactionToken || e.parameter.voterToken || ""); return json_(_spr); }
    if (action === "specialPhotoImage") return json_(getSpecialPhotoImageV208_(e.parameter.photoId,e.parameter.galleryId,e.parameter.pin||"",e.parameter.password||""));
    if (action === "specialPhotoDownload") return json_(specialPhotoDownloadV211_(e.parameter.photoId,e.parameter.galleryId,e.parameter.pin||"",e.parameter.password||""));
    if (action === "specialUploadUnread") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getSpecialUploadUnreadV243_(data.usuario || "ADM")); }
    return json_({ success: false, msg: "Acción GET no válida: " + action });
  } catch (err) {
    return json_({ success: false, msg: err.toString() });
  }
}


function getSpecialPhotoImageV208_(photoId,galleryId,pin,password){
  var id=String(photoId||'').trim(),gid=String(galleryId||'').trim();if(!id)throw new Error('Falta identificar la fotografía.');
  var hit=specialGalleryAnyRowV189_(gid);if(!hit)throw new Error('Galería no encontrada.');
  var admin=String(pin||'')==='3233',g=specialObjV191_(hit.r,admin);
  if(!admin&&!g.visible)throw new Error('Galería no disponible.');
  if(!admin&&g.passwordRequired&&!spPassOkV243_(hit,password))throw new Error('Esta galería es privada.');
  var fileId=id.indexOf('EXT_')===0?id.slice(4):'';
  if(!fileId){var rows=specialRowsV179_(ensureSpecialGallerySchemaV184_().p);for(var i=0;i<rows.length;i++){if(String(rows[i][0])===id&&String(rows[i][1])===gid){fileId=String(rows[i][7]||'');break}}}
  if(!fileId)throw new Error('Fotografía no encontrada.');
  var f=DriveApp.getFileById(fileId),blob=f.getBlob();
  return {success:true,imageData:'data:'+String(blob.getContentType()||'image/jpeg')+';base64,'+Utilities.base64Encode(blob.getBytes()),fileName:f.getName()};
}


function specialPhotoDownloadV211_(photoId,galleryId,pin,password){
  var admin=String(pin||'')==='3233';
  if(!admin){
    var hit=specialGalleryAnyRowV189_(String(galleryId||''));if(!hit)throw new Error('Galería no encontrada.');
    if(!specialObjV191_(hit.r,false).allowDownload)throw new Error('La descarga no está habilitada en esta galería.');
  }
  var data=getSpecialPhotoImageV208_(photoId,galleryId,pin,password);
  var sh=ensureSpecialGallerySchemaV184_().d;
  sh.appendRow([Utilities.getUuid(),String(galleryId||''),String(photoId||''),new Date(),admin?'ADM':'PUBLICO']);
  data.downloadTracked=true;
  return data;
}

function showSpecialPhotoV212_(d){
  var hit=specialGalleryAnyRowV189_(d.galleryId);if(!hit)throw new Error('Galería no encontrada.');
  var s=ensureSpecialGallerySchemaV184_(),rows=specialRowsV179_(s.p),pid=String(d.photoId||'');
  for(var i=0;i<rows.length;i++){if(String(rows[i][0])===pid&&String(rows[i][1])===String(d.galleryId)){s.p.getRange(i+2,13).setValue('PUBLICADA');return {success:true,hidden:false,photoId:pid};}}
  throw new Error('Fotografía no encontrada.');
}
function hideSpecialPhotoV211_(d){
  var hit=specialGalleryAnyRowV189_(d.galleryId);if(!hit)throw new Error('Galería no encontrada.');
  var s=ensureSpecialGallerySchemaV184_(),rows=specialRowsV179_(s.p),pid=String(d.photoId||'');
  for(var i=0;i<rows.length;i++){
    if(String(rows[i][0])===pid&&String(rows[i][1])===String(d.galleryId)){
      s.p.getRange(i+2,13).setValue('OCULTA');
      return {success:true,hidden:true,photoId:pid};
    }
  }
  /* V238: una foto que está solo en la carpeta de Drive se registra en la planilla al ocultarla. */
  if(pid.indexOf('EXT_')===0){
    var fid=pid.slice(4),f=DriveApp.getFileById(fid);
    s.p.appendRow([pid,String(d.galleryId),new Date(),'','','','',fid,f.getName(),String(f.getMimeType()||''),f.getSize(),specialImageUrlV179_(fid),'OCULTA']);
    return {success:true,hidden:true,photoId:pid};
  }
  throw new Error('Fotografía no encontrada.');
}

function doPost(e) {
  SP_SS_=null;SP_MEMO_=null;SP_ENS_={};
  try{return doPostCore_(e);}finally{spStampBump_();try{CacheService.getScriptCache().remove('spLive265');CacheService.getScriptCache().remove('spEv268');}catch(_e){}}
}
function doPostCore_(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    var data = {};
    try { data = JSON.parse(raw || "{}"); }
    catch (jsonErr) {
      // Tolerancia para envíos tipo formulario o text/plain mal interpretados.
      data = (e && e.parameter) ? e.parameter : {};
    }
    var action = data.action || "submitOrder";
    if (action === "deleteSpecialGallery" && String(data.pin || "") === "3233") { spPurgeCastingsForGalleryV243_(data.id || data.galleryId); try { var _mk=spMarksSheetV268_(); spFilterRowsV243_(_mk, function (r) { return String(r[1]) !== String(data.id || data.galleryId); }); } catch (mkErr) {} try { var _rs2 = spSS_().getSheetByName("GaleriasEspecialesSolicitudes_Tomauno"); if (_rs2) spFilterRowsV243_(_rs2, function (r) { return String(r[1]) !== String(data.id || data.galleryId); }); } catch (rmErr) {} }
    if (/^(createSpecialGallery|updateSpecialGallery|deleteSpecialGallery|setSpecialGalleryVisibility|uploadSpecialPhoto|hideSpecialPhoto|showSpecialPhoto|hideSpecialPhotographer|setSpecialCover|approveSpecialPhotos|saveSpecialCasting|setSpecialCastingStatus|deleteSpecialCasting)$/.test(String(action))) { try { cacheDropBigV238_(CacheService.getScriptCache(), "spglist_pub"); } catch (cacheErr) {} }
    if (action === "submitOrder") return json_(submitOrder_(data));
    if (action === "updateOrder") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(updateOrder_(data)); }
    if (action === "photographerMarkPaid") return json_(photographerMarkPaidV201_(data));
    if (action === "deleteOrder") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(deleteOrder_(data)); }
    if (action === "clearEventOrders") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(clearEventOrders_(data)); }
    if (action === "deleteOrdersBulk") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(deleteOrdersBulk_(data)); }
    if (action === "updateAlbumConfig") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(updateAlbumConfig_(data)); }
    if (action === "createAlbumV109") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(createAlbumV109_(data)); }
    if (action === "refreshAlbumPhotosV109") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(refreshAlbumPhotosV109_(data)); }
    if (action === "albumOrdersV259") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(albumOrdersV259_(data)); }
    if (action === "cleanupV259") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(spCleanupV259_(data)); }
    if (action === "deleteAlbumV109") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(deleteAlbumV109_(data)); }
    if (action === "setAlbumVisibility") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(setAlbumVisibility_(data)); }
    if (action === "setAlbumsGroup") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(setAlbumsGroupV91_(data)); }
    if (action === "saveAlbumGroupMeta") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(saveAlbumGroupMetaV91_(data)); }
    if (action === "renameAlbumGroup") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(renameAlbumGroupV94_(data)); }
    if (action === "deleteAlbumGroup") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(deleteAlbumGroupV128_(data)); }
    if (action === "setAlbumGroupVisibility") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(setAlbumGroupVisibilityV99_(data)); }
    if (action === "saveFreeTicket") { if (String(data.pin || "") !== "1234" && String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(saveFreeTicketV100_(data)); }
    if (action === "createMpPreference") return json_(createMpPreference_(data));
    if (action === "verifyMpPayment") return json_(verifyMpPayment_(data));
    if (action === "trackVisit") return json_(trackVisitV110_(data));
    if (action === "submitTalent") return json_(submitTalentV114_(data));
    if (action === "updateTalentStatus") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(updateTalentStatusV115_(data)); }
    if (action === "deleteTalent") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(deleteTalentV117_(data)); }
    if (action === "addReaction") return json_(addReactionV117_(data));
    if (action === "submitCommunityPhoto") return json_(submitCommunityPhotoV137_(data));
    if (action === "submitCommunityVideo") return json_(submitCommunityVideoV154_(data));
    if (action === "moderateCommunityPhoto") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(moderateCommunityPhotoV137_(data)); }
    if (action === "manageCommunityPhoto") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(manageCommunityPhotoV143_(data)); }
    if (action === "moderateCommunityVideo") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(moderateCommunityVideoV154_(data)); }
    if (action === "deleteCommunityVideo") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(deleteCommunityVideoV154_(data)); }
    if (action === "trackCommunityShare") return json_(trackCommunityShareV148_(data));
    if (action === "manageCommunitySchool") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(manageCommunitySchoolV138_(data)); }
    if (action === "setSpecialCardVisibility") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(setSpecialCardVisibilityV139_(data)); }
    if (action === "specialUploadUnread") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(getSpecialUploadUnreadV243_(data.usuario || "ADM")); }
    if (action === "markSpecialUploadsSeen") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(markSpecialUploadsSeenV243_(data.usuario || "ADM", data.galleryId)); }
    if (action === "hideSpecialPhotographer") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(hideSpecialPhotographerV194_(data)); }
    if (action === "createSpecialGallery") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(createSpecialGalleryV190_(data)); }
    if (action === "registerSpecialPhotographer") return json_(registerSpecialPhotographerV242_(data));
    if (action === "countSpecialDownloads") return json_(countSpecialDownloadsV242_(data));
    if (action === "uploadSpecialPhoto") return json_(uploadSpecialPhotoV194_(data));
    if (action === "setSpecialGalleryVisibility") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(setSpecialGalleryVisibilityV189_(data)); }
    if (action === "deleteSpecialGallery") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(deleteSpecialGalleryV191_(data)); }
    if (action === "deleteSpecialPhoto") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(deleteSpecialPhotoV189_(data)); }
    if (action === "hideSpecialPhoto") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(hideSpecialPhotoV211_(data)); }
    if (action === "showSpecialPhoto") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(showSpecialPhotoV212_(data)); }
    if (action === "voteSpecialPhoto") return json_(voteSpecialPhotoV191_(data));
    if (action === "unvoteSpecialPhoto") return json_(unvoteSpecialPhotoV197_(data));
    if (action === "specialGalleryReaction") return json_(specialGalleryReactionV235_(data));
    if (action === "trashSpecialPhoto") return json_(deleteSpecialPhotoV244_(data));
    if (action === "renameMarkV278") return json_(renameMarkV278_(data));
    if (action === "deleteMarkTagV282") return json_(deleteMarkTagV282_(data));
    if (action === "checkDupsV276") return json_(checkSpecialDupsV276_(data));
    if (action === "trashHiddenBulkV276") return json_(trashHiddenBulkV276_(data));
    if (action === "requestSpecialRemoval") return json_(requestSpecialRemovalV244_(data));
    if (action === "resolveSpecialRemoval") return json_(resolveSpecialRemovalV244_(data));
    if (action === "saveSpecialCasting") return json_(saveSpecialCastingV243_(data));
    if (action === "setSpecialCastingStatus") return json_(setSpecialCastingStatusV243_(data));
    if (action === "closeCastingV284") return json_(closeCastingV284_(data));
    if (action === "modelShareV287") return json_(modelShareV287_(data));
    if (action === "saveCompositeV289") return json_(saveCompositeV289_(data));
    if (action === "saveServicesV286") return json_(saveServicesV286_(data));
    if (action === "addCastingReviewV284") return json_(addCastingReviewV284_(data));
    if (action === "moderateReviewV284") return json_(moderateReviewV284_(data));
    if (action === "deleteSpecialCasting") return json_(deleteSpecialCastingV243_(data));
    if (action === "identifyCastingModel") return json_(identifyModelV243_(data));
    if (action === "myModelData") return json_(myModelDataV259_(data));
    if (action === "modelMsgSend") return json_(modelMsgSendV260_(data));
    if (action === "setModelFlagV272") return json_(spSetFlagV272_(data));
    if (action === "setModelStaffV271") return json_(spSetStaffV271_(data));
    if (action === "deleteModelProfileV271") return json_(spDeleteProfileV271_(data));
    if (action === "setModelTomaV270") return json_(spSetTomaV270_(data));
    if (action === "marksBulkV274") return json_(spMarksBulkV274_(data));
    if (action === "addSpecialMarkV268") return json_(spMarkAddV268_(data));
    if (action === "deleteSpecialMarkV268") return json_(spMarkDelV268_(data));
    if (action === "modelNoteSave") return json_(modelNoteSaveV260_(data));
    if (action === "modelMsgDelete") return json_(modelMsgDeleteV261_(data));
    if (action === "applyToCasting") return json_(applyToCastingV243_(data));
    if (action === "withdrawFromCasting") return json_(withdrawFromCastingV243_(data));
    if (action === "registerCastingPro") return json_(registerCastingProV243_(data));
    if (action === "selectCastingModel") return json_(selectCastingModelV243_(data));
    if (action === "unselectCastingModel") return json_(unselectCastingModelV243_(data));
    if (action === "removeCastingPro") return json_(removeCastingProV257_(data));
    if (action === "editCastingPro") return json_(editCastingProV266_(data));
    if (action === "markCastingNotified") return json_(markCastingNotifiedV245_(data));
    if (action === "updateSpecialPhotographer") return json_(updateSpecialPhotographerV241_(data));
    if (action === "approveSpecialPhotos") return json_(approveSpecialPhotosV240_(data));
    if (action === "setSpecialCover") return json_(setSpecialCoverV240_(data));
    if (action === "addSpecialTags") return json_(addSpecialTagsV239_(data));
    if (action === "deleteSpecialTag") return json_(deleteSpecialTagV239_(data));
    if (action === "reviewSpecialTags") return json_(reviewSpecialTagsV239_(data));
    if (action === "addSpecialLead") return json_(addSpecialLeadV239_(data));
    if (action === "deleteSpecialLead") return json_(deleteSpecialLeadV239_(data));
    if (action === "markSpecialLeadsSeen") return json_(markSpecialLeadsSeenV239_(data));
    if (action === "setSpecialAward") return json_(setSpecialAwardV183_(data));
    if (action === "setSpecialResultsRevealed") return json_(setSpecialResultsRevealedV183_(data));
    if (action === "removeSpecialPhotographerLogo") return json_(removeSpecialPhotographerLogoV183_(data));
    if (action === "updateSpecialGallery") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(updateSpecialGalleryV190_(data)); }
    if (action === "setSpecialCardVisibility") { if (String(data.pin || "") !== "3233") throw new Error("PIN inválido"); return json_(setSpecialCardVisibilityV139_(data)); }
    return json_({ success: false, msg: "Acción POST no válida: " + action });
  } catch (err) {
    return json_({ success: false, msg: err && err.message ? err.message : String(err) });
  }
}

/* V137 - Estudiantina Posadas 2026: envíos moderados, aislados de los álbumes comerciales. */
function ensureCommunitySheetV137_(){
  var ss=spSS_(),name="Estudiantina_2026",sh=ss.getSheetByName(name);
  var h=["ID","Fecha","Estado","Colegio","Categoria","Nombre","Edad","Instagram","Fotografo","Tutor","WhatsappTutor","Autorizacion","FileId","FileName","Actualizado","Destacada"];
  if(!sh){sh=ss.insertSheet(name);sh.getRange(1,1,1,h.length).setValues([h]);sh.setFrozenRows(1)}
  else if(sh.getLastColumn()<h.length)sh.getRange(1,1,1,h.length).setValues([h]);
  return sh;
}
function communityFoldersV137_(){
  var root=DriveApp.getFolderById(ROOT_FOLDER_ID),it=root.getFoldersByName("ESTUDIANTINA_POSADAS_2026"),base=it.hasNext()?it.next():root.createFolder("ESTUDIANTINA_POSADAS_2026");
  function child(n){var x=base.getFoldersByName(n);return x.hasNext()?x.next():base.createFolder(n)}
  return {base:base,pending:child("PENDIENTES"),published:child("PUBLICADAS"),discarded:child("DESCARTADAS")};
}
function cleanCommunityTextV137_(v,max){return String(v||"").replace(/[<>]/g,"").trim().slice(0,max||120)}
function communitySchoolKeyV138_(v){return String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim()}
function canonicalCommunitySchoolV138_(school,sh){
  var clean=cleanCommunityTextV137_(school,70),key=communitySchoolKeyV138_(clean),known={"nacional":"Nacional","industrial":"Industrial","normal mixta":"Normal Mixta","comercio 6":"Comercio 6","santa maria":"Santa María","san basilio":"San Basilio","instituto santa catalina":"Instituto Santa Catalina","roque gonzalez":"Roque González","martin de moussy":"Martín de Moussy","jesus nino":"Jesús Niño","madre de la misericordia":"Madre de la Misericordia","lisandro de la torre":"Lisandro de la Torre","epet 1":"EPET 1","epet 2":"EPET 2","cep 4":"CEP 4"};
  if(known[key])return known[key];
  if(sh&&sh.getLastRow()>1){var old=sh.getRange(2,4,sh.getLastRow()-1,1).getDisplayValues();for(var i=0;i<old.length;i++)if(communitySchoolKeyV138_(old[i][0])===key)return old[i][0]}
  return clean.replace(/\s+/g," ");
}
function submitCommunityPhotoV137_(d){
  var sh=ensureCommunitySheetV137_(),school=canonicalCommunitySchoolV138_(d.school,sh),category=cleanCommunityTextV137_(d.category,70),name=cleanCommunityTextV137_(d.name,90),age=Number(d.age||0),tutor=cleanCommunityTextV137_(d.tutor,90),tutorPhone=String(d.tutorPhone||"").replace(/\D/g,"");
  if(!school||!category||name.length<2)throw new Error("Completá colegio, categoría y nombre.");
  if(!(age>=13&&age<=99))throw new Error("Ingresá una edad válida.");
  if(age<18&&(tutor.length<3||tutorPhone.length<10))throw new Error("Para menores necesitamos nombre y celular del tutor.");
  if(d.consent!==true)throw new Error("Necesitamos la autorización para revisar la fotografía.");
  var raw=String(d.imageData||""),m=raw.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);if(!m)throw new Error("La fotografía no tiene un formato válido.");
  var bytes=Utilities.base64Decode(m[2]);if(bytes.length>6500000)throw new Error("La fotografía supera el máximo permitido de 6 MB.");
  var ext=/png/i.test(m[1])?"png":/webp/i.test(m[1])?"webp":"jpg",id=Utilities.getUuid(),fileName=id+"_"+school.replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ-]+/g,"_").slice(0,35)+"."+ext;
  var folders=communityFoldersV137_(),file=folders.pending.createFile(Utilities.newBlob(bytes,m[1],fileName));
  var now=new Date();
  sh.appendRow([id,now,"PENDIENTE",school,category,name,age,cleanCommunityTextV137_(d.instagram,60),cleanCommunityTextV137_(d.photographer,90),age<18?tutor:"",age<18?tutorPhone:"","SI",file.getId(),fileName,now]);
  return {success:true,id:id,status:"PENDIENTE",msg:"Fotografía recibida. Se publicará después de la revisión de Tomauno."};
}
function getCommunityPhotosV137_(admin){
  var sh=ensureCommunitySheetV137_(),values=sh.getDataRange().getValues(),out=[];
  for(var i=1;i<values.length;i++){var r=values[i],state=String(r[2]||"").toUpperCase();if(!admin&&state!=="PUBLICADA")continue;out.push({row:i+1,id:String(r[0]||""),date:r[1]||"",status:state,school:String(r[3]||""),category:String(r[4]||""),name:String(r[5]||""),age:Number(r[6]||0),instagram:String(r[7]||""),photographer:String(r[8]||""),tutor:admin?String(r[9]||""):"",tutorPhone:admin?String(r[10]||""):"",fileId:String(r[12]||""),featured:String(r[15]||"").toUpperCase()==="SI",imageUrl:(admin||state==="PUBLICADA")?("https://drive.google.com/thumbnail?id="+String(r[12]||"")+"&sz=w1400"):""})}
  var photoPending=admin?out.filter(function(x){return x.status==="PENDIENTE"}).length:0,response={success:true,photos:out.reverse(),pending:photoPending};if(admin){var videoData=getCommunityVideosV154_(true);response.videos=videoData.videos;response.videoStorage=videoData.storage;response.videoPending=videoData.pending;response.photoPending=photoPending;response.pending=photoPending+videoData.pending;response.diffusion=getCommunityShareTotalsV149_()}return response;
}
/* V145 - Entrega el original únicamente cuando la foto está publicada. */
function getCommunityPhotoImageV145_(photoId){
  var id=String(photoId||"").trim();if(!id)throw new Error("Falta la fotografía.");
  var sh=ensureCommunitySheetV137_(),values=sh.getDataRange().getValues(),fileId="",state="";
  for(var i=1;i<values.length;i++)if(String(values[i][0]||"")===id){state=String(values[i][2]||"").toUpperCase();fileId=String(values[i][12]||"");break}
  if(state!=="PUBLICADA"||!fileId)throw new Error("La fotografía no está disponible públicamente.");
  var blob=DriveApp.getFileById(fileId).getBlob(),mime=blob.getContentType();
  if(!/^image\/(jpeg|png|webp)$/i.test(mime))throw new Error("El archivo publicado no es una imagen válida.");
  return {success:true,mimeType:mime,imageData:"data:"+mime+";base64,"+Utilities.base64Encode(blob.getBytes())};
}
/* V148 - Métricas agregadas de descarga y difusión; no guarda datos personales. */
function ensureCommunityShareSheetV148_(){
  var ss=spSS_(),name="Estudiantina_Difusion",sh=ss.getSheetByName(name),h=["PhotoId","Colegio","Categoria","Descargas","Compartidos","Actualizado"];
  if(!sh){sh=ss.insertSheet(name);sh.getRange(1,1,1,h.length).setValues([h]);sh.setFrozenRows(1)}
  else if(sh.getLastColumn()<h.length)sh.getRange(1,1,1,h.length).setValues([h]);
  return sh;
}
function getCommunityShareTotalsV149_(){var sh=ensureCommunityShareSheetV148_(),downloads=0,shares=0;if(sh.getLastRow()>1)sh.getRange(2,4,sh.getLastRow()-1,2).getValues().forEach(function(r){downloads+=Number(r[0]||0);shares+=Number(r[1]||0)});return {downloads:downloads,shares:shares,total:downloads+shares}}
function communityShareMetaV148_(id){
  if(id==="FLYER_OFICIAL")return {id:id,school:"General",category:"Flyer oficial",fileId:""};
  var sh=ensureCommunitySheetV137_(),v=sh.getDataRange().getValues();
  for(var i=1;i<v.length;i++)if(String(v[i][0]||"")===id&&String(v[i][2]||"").toUpperCase()==="PUBLICADA")return {id:id,school:String(v[i][3]||""),category:String(v[i][4]||""),fileId:String(v[i][12]||"")};
  throw new Error("La fotografía no está publicada.");
}
function trackCommunityShareV148_(d){
  var id=String(d.photoId||"").trim(),type=String(d.type||"").toUpperCase();if(type!=="DESCARGA"&&type!=="COMPARTIR")throw new Error("Actividad inválida.");
  var meta=communityShareMetaV148_(id),lock=LockService.getScriptLock();lock.waitLock(8000);
  try{var sh=ensureCommunityShareSheetV148_(),last=sh.getLastRow(),row=0;if(last>1){var ids=sh.getRange(2,1,last-1,1).getDisplayValues();for(var i=0;i<ids.length;i++)if(String(ids[i][0])===id){row=i+2;break}}
    if(!row){sh.appendRow([id,meta.school,meta.category,type==="DESCARGA"?1:0,type==="COMPARTIR"?1:0,new Date()]);row=sh.getLastRow()}
    else{var col=type==="DESCARGA"?4:5,cell=sh.getRange(row,col);cell.setValue(Number(cell.getValue()||0)+1);sh.getRange(row,6).setValue(new Date())}
    return {success:true,photoId:id,type:type};
  }finally{try{lock.releaseLock()}catch(_e){}}
}
function getCommunityShareStatsV148_(){
  var sh=ensureCommunityShareSheetV148_(),out=[],meta={};try{var photos=getCommunityPhotosV137_(false).photos||[];photos.forEach(function(p){meta[p.id]=p})}catch(_e){}
  if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,6).getValues().forEach(function(r){var id=String(r[0]||""),p=meta[id]||{};out.push({photoId:id,school:String(r[1]||""),category:String(r[2]||""),downloads:Number(r[3]||0),shares:Number(r[4]||0),updated:r[5]||"",imageUrl:p.imageUrl||""})});
  out.sort(function(a,b){return (b.downloads+b.shares)-(a.downloads+a.shares)});return {success:true,stats:out,totals:{downloads:out.reduce(function(n,x){return n+x.downloads},0),shares:out.reduce(function(n,x){return n+x.shares},0)}};
}
function moderateCommunityPhotoV137_(d){
  var id=String(d.id||""),state=String(d.state||"").toUpperCase();if(["PUBLICADA","DESCARTADA"].indexOf(state)<0)throw new Error("Estado inválido.");
  var sh=ensureCommunitySheetV137_(),vals=sh.getDataRange().getValues(),row=0,fileId="";for(var i=1;i<vals.length;i++)if(String(vals[i][0])===id){row=i+1;fileId=String(vals[i][12]||"");break}if(!row)throw new Error("No se encontró el envío.");
  sh.getRange(row,3).setValue(state);sh.getRange(row,15).setValue(new Date());return {success:true,id:id,status:state};
}
function manageCommunityPhotoV143_(d){
  var id=String(d.id||""),mode=String(d.mode||"").toUpperCase();if(!id)throw new Error("Falta la fotografía.");if(mode!=="FEATURE"&&mode!=="DELETE")throw new Error("Acción inválida.");
  var lock=LockService.getScriptLock();lock.waitLock(10000);try{var sh=ensureCommunitySheetV137_(),vals=sh.getDataRange().getValues(),row=0,fileId="";for(var i=1;i<vals.length;i++)if(String(vals[i][0])===id){row=i+1;fileId=String(vals[i][12]||"");break}if(!row)throw new Error("No se encontró la fotografía.");
    if(mode==="FEATURE"){var featured=d.featured===true||String(d.featured)==="true"||String(d.featured)==="1";sh.getRange(row,16).setValue(featured?"SI":"NO");sh.getRange(row,15).setValue(new Date());return {success:true,id:id,featured:featured}}
    if(fileId){try{DriveApp.getFileById(fileId).setTrashed(true)}catch(_e){}}
    sh.deleteRow(row);return {success:true,id:id,deleted:true};
  }finally{try{lock.releaseLock()}catch(_e){}}
}
function getSpecialCardsConfigV139_(){var p=PropertiesService.getScriptProperties(),v=p.getProperty("SPECIAL_CARD_ESTUDIANTINA_VISIBLE");return {success:true,estudiantinaVisible:v===null?true:v==="1"}}
function setSpecialCardVisibilityV139_(d){var visible=d.visible===true||String(d.visible)==="true"||String(d.visible)==="1";PropertiesService.getScriptProperties().setProperty("SPECIAL_CARD_ESTUDIANTINA_VISIBLE",visible?"1":"0");return {success:true,estudiantinaVisible:visible}}
function manageCommunitySchoolV138_(d){
  var mode=String(d.mode||"").toUpperCase(),oldName=cleanCommunityTextV137_(d.oldName,70),newName=cleanCommunityTextV137_(d.newName,70),oldKey=communitySchoolKeyV138_(oldName);
  if(!oldKey)throw new Error("Indicá el colegio que querés modificar.");
  if(mode!=="RENAME"&&mode!=="DELETE")throw new Error("Acción de colegio inválida.");
  if(mode==="RENAME"&&newName.length<2)throw new Error("Escribí el nombre nuevo del colegio.");
  var sh=ensureCommunitySheetV137_(),last=sh.getLastRow(),changed=0;if(last<2)return {success:true,changed:0};
  var range=sh.getRange(2,4,last-1,1),values=range.getDisplayValues();
  for(var i=0;i<values.length;i++)if(communitySchoolKeyV138_(values[i][0])===oldKey){values[i][0]=mode==="DELETE"?"Sin colegio":newName;changed++}
  if(changed)range.setValues(values);
  return {success:true,changed:changed,school:mode==="DELETE"?"Sin colegio":newName};
}

/* V154 - Videos moderados de Estudiantina. El total se calcula desde la planilla, sin recorrer Drive. */
var COMMUNITY_VIDEO_LIMIT_V154_=10*1024*1024*1024;
var COMMUNITY_VIDEO_WARNING_V154_=8.5*1024*1024*1024;
function ensureCommunityVideosSheetV154_(){
  var ss=spSS_(),name="Estudiantina_Videos",sh=ss.getSheetByName(name),h=["ID","Fecha","Estado","Colegio","Nombre","Edad","Instagram","Descripcion","Tutor","WhatsappTutor","Autorizacion","FileId","FileName","MimeType","Bytes","Duracion","Actualizado"];
  if(!sh){sh=ss.insertSheet(name);sh.getRange(1,1,1,h.length).setValues([h]);sh.setFrozenRows(1)}
  else if(sh.getLastColumn()<h.length)sh.getRange(1,1,1,h.length).setValues([h]);
  return sh;
}
function communityVideoFoldersV154_(){
  var c=communityFoldersV137_(),it=c.base.getFoldersByName("VIDEOS"),base=it.hasNext()?it.next():c.base.createFolder("VIDEOS");
  function child(n){var x=base.getFoldersByName(n);return x.hasNext()?x.next():base.createFolder(n)}
  return {base:base,pending:child("PENDIENTES"),published:child("PUBLICADOS")};
}
function communityVideoStorageV154_(sh){
  sh=sh||ensureCommunityVideosSheetV154_();var used=0;if(sh.getLastRow()>1)sh.getRange(2,15,sh.getLastRow()-1,1).getValues().forEach(function(r){used+=Number(r[0]||0)});
  return {usedBytes:used,limitBytes:COMMUNITY_VIDEO_LIMIT_V154_,warningBytes:COMMUNITY_VIDEO_WARNING_V154_,availableBytes:Math.max(0,COMMUNITY_VIDEO_LIMIT_V154_-used),warning:used>=COMMUNITY_VIDEO_WARNING_V154_,full:used>=COMMUNITY_VIDEO_LIMIT_V154_};
}
function submitCommunityVideoV154_(d){
  var sh=ensureCommunityVideosSheetV154_(),school=canonicalCommunitySchoolV138_(d.school,ensureCommunitySheetV137_()),name=cleanCommunityTextV137_(d.name,90),age=Number(d.age||0),instagram=cleanCommunityTextV137_(d.instagram,60),description=cleanCommunityTextV137_(d.description,180),tutor=cleanCommunityTextV137_(d.tutor,90),tutorPhone=String(d.tutorPhone||"").replace(/\D/g,""),duration=Number(d.duration||0);
  if(!school||name.length<2)throw new Error("Completá colegio y nombre.");if(!(age>=13&&age<=99))throw new Error("Ingresá una edad válida.");if(age<18&&(tutor.length<3||tutorPhone.length<10))throw new Error("Para menores necesitamos nombre y celular del tutor.");if(d.consent!==true)throw new Error("Necesitamos la autorización para revisar el video.");if(!(duration>0&&duration<=30.5))throw new Error("El video puede durar como máximo 30 segundos.");
  var raw=String(d.videoData||""),m=raw.match(/^data:(video\/(?:mp4|webm|quicktime));base64,([A-Za-z0-9+/=]+)$/i);if(!m)throw new Error("Usá un video MP4, WEBM o MOV.");var bytes=Utilities.base64Decode(m[2]);if(bytes.length>80*1024*1024)throw new Error("El video supera el máximo permitido de 80 MB.");
  var lock=LockService.getScriptLock();lock.waitLock(20000);try{var storage=communityVideoStorageV154_(sh);if(storage.usedBytes+bytes.length>COMMUNITY_VIDEO_LIMIT_V154_)throw new Error("El espacio de videos llegó a 10 GB. Tomauno debe liberar espacio antes de recibir nuevos videos.");var id=Utilities.getUuid(),ext=/webm/i.test(m[1])?"webm":/quicktime/i.test(m[1])?"mov":"mp4",fileName=id+"_"+school.replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ-]+/g,"_").slice(0,35)+"."+ext,folders=communityVideoFoldersV154_(),file=folders.pending.createFile(Utilities.newBlob(bytes,m[1],fileName)),now=new Date();sh.appendRow([id,now,"PENDIENTE",school,name,age,instagram,description,age<18?tutor:"",age<18?tutorPhone:"","SI",file.getId(),fileName,m[1],bytes.length,duration,now]);storage=communityVideoStorageV154_(sh);return {success:true,id:id,status:"PENDIENTE",storage:storage,msg:"Video recibido. Se publicará después de la revisión de Tomauno."}}finally{try{lock.releaseLock()}catch(_e){}}
}
function getCommunityVideosV154_(admin){
  var sh=ensureCommunityVideosSheetV154_(),v=sh.getDataRange().getValues(),out=[];for(var i=1;i<v.length;i++){var r=v[i],state=String(r[2]||"").toUpperCase();if(!admin&&state!=="PUBLICADO")continue;var fileId=String(r[11]||"");out.push({row:i+1,id:String(r[0]||""),date:r[1]||"",status:state,school:String(r[3]||""),name:String(r[4]||""),age:Number(r[5]||0),instagram:String(r[6]||""),description:String(r[7]||""),tutor:admin?String(r[8]||""):"",tutorPhone:admin?String(r[9]||""):"",fileId:fileId,fileName:String(r[12]||""),mimeType:String(r[13]||""),bytes:Number(r[14]||0),duration:Number(r[15]||0),driveUrl:(admin||state==="PUBLICADO")?("https://drive.google.com/file/d/"+fileId+"/view"):"",videoUrl:(admin||state==="PUBLICADO")?("https://drive.google.com/uc?export=download&id="+fileId):"",previewUrl:(admin||state==="PUBLICADO")?("https://drive.google.com/file/d/"+fileId+"/preview"):"",posterUrl:(admin||state==="PUBLICADO")?("https://drive.google.com/thumbnail?id="+fileId+"&sz=w1000"):""})}out.reverse();return {success:true,videos:out,pending:admin?out.filter(function(x){return x.status==="PENDIENTE"}).length:0,storage:admin?communityVideoStorageV154_(sh):undefined};
}
function moderateCommunityVideoV154_(d){
  var id=String(d.id||""),state=String(d.state||"").toUpperCase();if(state!=="PUBLICADO"&&state!=="DESCARTADO")throw new Error("Estado inválido.");var sh=ensureCommunityVideosSheetV154_(),v=sh.getDataRange().getValues(),row=0,fileId="";for(var i=1;i<v.length;i++)if(String(v[i][0]||"")===id){row=i+1;fileId=String(v[i][11]||"");break}if(!row)throw new Error("No se encontró el video.");if(state==="PUBLICADO"&&fileId){var file=DriveApp.getFileById(fileId),folders=communityVideoFoldersV154_();file.moveTo(folders.published)}sh.getRange(row,3).setValue(state);sh.getRange(row,17).setValue(new Date());return {success:true,id:id,status:state};
}
function deleteCommunityVideoV154_(d){
  var id=String(d.id||"");if(!id)throw new Error("Falta el video.");var lock=LockService.getScriptLock();lock.waitLock(10000);try{var sh=ensureCommunityVideosSheetV154_(),v=sh.getDataRange().getValues(),row=0,fileId="";for(var i=1;i<v.length;i++)if(String(v[i][0]||"")===id){row=i+1;fileId=String(v[i][11]||"");break}if(!row)throw new Error("No se encontró el video.");if(fileId)try{DriveApp.getFileById(fileId).setTrashed(true)}catch(_e){}sh.deleteRow(row);return {success:true,id:id,deleted:true,storage:communityVideoStorageV154_(sh)}}finally{try{lock.releaseLock()}catch(_e2){}}
}

/* V110 - Contadores públicos simples. Cada carga cuenta; no identifica personas. */
function ensureVisitsSheetV110_() {
  var ss=spSS_(),sh=ss.getSheetByName("Visitas_Tomauno");
  var header=["Clave","Tipo","BridgeId","Album","Total","Actualizado"];
  if(!sh){sh=ss.insertSheet("Visitas_Tomauno");sh.getRange(1,1,1,header.length).setValues([header]);sh.setFrozenRows(1)}
  else if(sh.getLastColumn()<header.length){sh.getRange(1,1,1,header.length).setValues([header]);sh.setFrozenRows(1)}
  return sh;
}
function getVisitStatsV110_() {
  var sh=ensureVisitsSheetV110_(),site=0,albums={},parents={};
  if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,6).getValues().forEach(function(r){
    var key=String(r[0]||""),total=Number(r[4]||0);
    if(key==="SITE")site=total;
    else if(String(r[1]||"").toUpperCase()==="ALBUM"&&r[2])albums[String(r[2])]=total;
    else if(String(r[1]||"").toUpperCase()==="PARENT"&&r[3])parents[String(r[3])]=total;
  });
  return {success:true,siteTotal:site,albums:albums,parents:parents};
}
function trackVisitV110_(data) {
  var requested=String(data.visitType||"SITE").toUpperCase();
  var type=requested==="ALBUM"?"ALBUM":(requested==="PARENT"?"PARENT":"SITE");
  var bridge=type==="ALBUM"?String(data.bridgeId||"").trim():"";
  var parent=type==="PARENT"?String(data.parentName||data.albumName||"").trim():"";
  if(type==="ALBUM"&&!bridge)throw new Error("Falta identificar el álbum.");
  if(type==="ALBUM"&&!validateBridgeAlbum_(bridge))throw new Error("El álbum no pertenece a la galería administrada.");
  if(type==="PARENT"&&!parent)throw new Error("Falta identificar el álbum padre.");
  var key=type==="SITE"?"SITE":(type==="PARENT"?"PARENT:"+parent:"ALBUM:"+bridge),lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    var sh=ensureVisitsSheetV110_(),row=0,total=0,last=sh.getLastRow();
    if(last>1){var vals=sh.getRange(2,1,last-1,6).getValues();for(var i=0;i<vals.length;i++)if(String(vals[i][0]||"")===key){row=i+2;total=Number(vals[i][4]||0);break}}
    total++;
    var album=type==="ALBUM"?String(data.albumName||"").trim():(type==="PARENT"?parent:"Sitio Tomauno Fotografías");
    if(!row)row=sh.getLastRow()+1;
    sh.getRange(row,1,1,6).setValues([[key,type,bridge,album,total,new Date()]]);
    return {success:true,type:type,bridgeId:bridge,total:total};
  }finally{try{lock.releaseLock()}catch(e){}}
}

/* V114 - Postulaciones privadas de talentos, activables por álbum. */
function ensureTalentsSheetV114_() {
  var ss=spSS_(),sh=ss.getSheetByName("Talentos_Tomauno");
  var header=["Fecha","Estado","BridgeID","Album","FotoID","Foto","Nombre","Edad","Instagram","Whatsapp","Perfil","TutorNombre","TutorCelular","Descripcion","FotoURL","Autorizacion"];
  if(!sh){sh=ss.insertSheet("Talentos_Tomauno");sh.getRange(1,1,1,header.length).setValues([header]);sh.setFrozenRows(1)}
  else if(sh.getLastColumn()<header.length){
    var oldRows=sh.getLastRow()>1?sh.getRange(2,1,sh.getLastRow()-1,Math.max(13,sh.getLastColumn())).getValues():[];
    sh.getRange(1,1,1,header.length).setValues([header]);
    if(oldRows.length){var migrated=oldRows.map(function(r){return [r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7],r[8],r[9],r[10],r[11],"","","",r[12]]});sh.getRange(2,1,migrated.length,header.length).setValues(migrated)}
  }
  return sh;
}
function safeTalentTextV114_(value,max) { var s=String(value||"").trim().slice(0,max||160); return /^[=+\-@]/.test(s)?("'"+s):s; }
function submitTalentV114_(data) {
  var bridge=String(data.bridgeId||"").trim(),cfg=getAlbumConfigMap_()[bridge]||null;
  if(!bridge||!cfg||!cfg.talentosEnabled)throw new Error("La convocatoria de talentos no está habilitada para este álbum.");
  var name=safeTalentTextV114_(data.name,90),age=Number(data.age||0),ig=safeTalentTextV114_(String(data.instagram||"").replace(/^@/,""),80);
  var waDigits=String(data.whatsapp||"").replace(/\D/g,""),wa=sanitizeWhatsappConfig_(data.whatsapp),profile=safeTalentTextV114_(data.profile,80);
  var tutorName=safeTalentTextV114_(data.tutorName,90),tutorDigits=String(data.tutorPhone||"").replace(/\D/g,""),tutorPhone=sanitizeWhatsappConfig_(data.tutorPhone);
  var description=safeTalentTextV114_(data.description,500),photoUrl=safeTalentTextV114_(data.photoUrl,500);
  if(name.length<2)throw new Error("Ingresá tu nombre.");
  if(!(age>=12&&age<=99))throw new Error("Ingresá una edad válida.");
  if(waDigits&&(!wa||waDigits.length<10||waDigits.length>15))throw new Error("El WhatsApp no parece completo. Escribilo con código de país y área, sólo números. Ejemplo Argentina: 5493764354522.");
  if(!ig&&!wa)throw new Error("Ingresá tu Instagram o un WhatsApp completo con código de país y área.");
  if(data.consent!==true&&String(data.consent)!=="true")throw new Error("Debés autorizar el contacto de Tomauno.");
  if(age<18&&!tutorName)throw new Error("Falta el nombre y apellido del tutor responsable.");
  if(age<18&&(!tutorPhone||tutorDigits.length<10||tutorDigits.length>15))throw new Error("El celular del tutor no parece completo. Escribilo con código de país y área, sólo números. Ejemplo Argentina: 5493764354522.");
  var lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    var sh=ensureTalentsSheetV114_();
    sh.appendRow([new Date(),"NUEVO",bridge,safeTalentTextV114_(data.albumName||cfg.title,120),safeTalentTextV114_(data.photoId,160),safeTalentTextV114_(data.photoName,180),name,age,ig,wa,profile,tutorName,tutorPhone,description,photoUrl,"SI"]);
    SpreadsheetApp.flush();return {success:true,message:"Tu perfil fue enviado a Tomauno."};
  }finally{try{lock.releaseLock()}catch(e){}}
}
function getTalentsAdminV115_(){
  var sh=ensureTalentsSheetV114_(),out=[];
  if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,16).getValues().forEach(function(r,i){var id=String(r[4]||""),url=String(r[14]||"");if(!url&&/^[-\w]{20,}$/.test(id))url="https://lh3.googleusercontent.com/d/"+id+"=w1000";out.push({row:i+2,fecha:r[0],estado:String(r[1]||"NUEVO"),bridgeId:String(r[2]||""),album:String(r[3]||""),photoId:id,photoName:String(r[5]||""),name:String(r[6]||""),age:Number(r[7]||0),instagram:String(r[8]||""),whatsapp:String(r[9]||""),profile:String(r[10]||""),tutorName:String(r[11]||""),tutorPhone:String(r[12]||""),description:String(r[13]||""),photoUrl:url,photoFullUrl:/^[-\w]{20,}$/.test(id)?"https://drive.google.com/file/d/"+id+"/view":url})});
  out.reverse();return {success:true,talents:out};
}
function updateTalentStatusV115_(data){
  var sh=ensureTalentsSheetV114_(),row=Number(data.row||0),status=String(data.status||"").toUpperCase();
  if(row<2||row>sh.getLastRow())throw new Error("Postulación inválida.");
  if(["NUEVO","VISTO","CONTACTADO","DESCARTADO"].indexOf(status)<0)throw new Error("Estado inválido.");
  sh.getRange(row,2).setValue(status);return {success:true,row:row,status:status};
}
function deleteTalentV117_(data){
  var sh=ensureTalentsSheetV114_(),row=Number(data.row||0);
  if(row<2||row>sh.getLastRow())throw new Error("Postulación inválida.");
  sh.deleteRow(row);SpreadsheetApp.flush();return {success:true};
}

function ensureReactionsSheetV117_(){
  var ss=spSS_(),sh=ss.getSheetByName("Reacciones_Tomauno"),h=["BridgeID","FotoID","MeGusta","Genial","Aplausos","Actualizado"];
  if(!sh){sh=ss.insertSheet("Reacciones_Tomauno");sh.getRange(1,1,1,h.length).setValues([h]);sh.setFrozenRows(1)}
  return sh;
}
function reactionRowV117_(sh,bridge,photo){
  var last=sh.getLastRow();if(last<2)return 0;var v=sh.getRange(2,1,last-1,2).getValues();
  for(var i=0;i<v.length;i++)if(String(v[i][0])===bridge&&String(v[i][1])===photo)return i+2;return 0;
}
function getReactionCountsV117_(bridge,photo){
  bridge=String(bridge||"").trim();photo=String(photo||"").trim();if(!bridge)throw new Error("Falta identificar el álbum.");
  var community=bridge==="COMMUNITY_ESTUDIANTINA_2026",cfg=community?null:getAlbumConfigMap_()[bridge];if(!community&&(!cfg||!cfg.reaccionesEnabled))return {success:true,enabled:false,counts:{},photos:{}};
  var sh=ensureReactionsSheetV117_(),last=sh.getLastRow(),photos={};if(last>1)sh.getRange(2,1,last-1,5).getValues().forEach(function(v){if(String(v[0])!==bridge)return;photos[String(v[1])]={heart:Number(v[2]||0),fire:Number(v[3]||0),clap:Number(v[4]||0)}});
  return {success:true,enabled:true,counts:photo?(photos[photo]||{heart:0,fire:0,clap:0}):{},photos:photos};
}
function addReactionV117_(data){
  var bridge=String(data.bridgeId||"").trim(),photo=String(data.photoId||"").trim(),type=String(data.reaction||"").toLowerCase(),col={heart:3,fire:4,clap:5}[type];
  if(!bridge||!photo||!col)throw new Error("Reacción inválida.");var community=bridge==="COMMUNITY_ESTUDIANTINA_2026",cfg=community?null:getAlbumConfigMap_()[bridge];if(!community&&(!cfg||!cfg.reaccionesEnabled))throw new Error("Las reacciones no están habilitadas.");
  var lock=LockService.getScriptLock();lock.waitLock(10000);try{var sh=ensureReactionsSheetV117_(),row=reactionRowV117_(sh,bridge,photo);if(!row){row=sh.getLastRow()+1;sh.getRange(row,1,1,6).setValues([[bridge,photo,0,0,0,new Date()]])}var next=Number(sh.getRange(row,col).getValue()||0)+1;sh.getRange(row,col).setValue(next);sh.getRange(row,6).setValue(new Date());return {success:true,reaction:type,count:next}}finally{try{lock.releaseLock()}catch(e){}}
}


function ensureFreeTicketsSheetV100_() {
  var ss = spSS_();
  var sh = ss.getSheetByName("Tickets_Tomauno");
  var header = ["FechaRegistro","Ticket","Cliente","Concepto","Descripcion","FechaTicket","Importe","Estado","Canal"];
  if (!sh) {
    sh = ss.insertSheet("Tickets_Tomauno");
    sh.getRange(1,1,1,header.length).setValues([header]);
    sh.setFrozenRows(1);
  } else if (sh.getLastColumn() < header.length) {
    sh.getRange(1,1,1,header.length).setValues([header]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function saveFreeTicketV100_(data) {
  var concepto = String(data.concepto || "").trim();
  var importe = Number(data.importe || 0);
  if (!concepto) throw new Error("Falta el concepto del ticket.");
  if (!(importe >= 0)) throw new Error("Importe inválido.");

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ensureFreeTicketsSheetV100_();
    var now = new Date();
    var tz = Session.getScriptTimeZone() || "America/Argentina/Buenos_Aires";
    var ticket = "TL-" + Utilities.formatDate(now,tz,"yyyyMMdd-HHmmss") + "-" + Math.floor(100+Math.random()*900);

    sh.appendRow([
      now,
      ticket,
      String(data.cliente || "").trim(),
      concepto,
      String(data.descripcion || "").trim(),
      String(data.fechaTicket || "").trim(),
      importe,
      String(data.estado || "PENDIENTE").toUpperCase(),
      "MANUAL"
    ]);
    SpreadsheetApp.flush();
    return {success:true,ticket:ticket,row:sh.getLastRow()};
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function extractDriveFolderId_(value) {
  value = String(value || "").trim();
  if (!value) return "";

  // Quita parámetros de links compartidos.
  value = value.split("?")[0].trim();

  // URL normal de carpeta: https://drive.google.com/drive/folders/ID
  var m = value.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (m && m[1]) return m[1];

  // URLs alternativas: ?id=ID, /file/d/ID, /open?id=ID
  m = String(value || "").match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m && m[1]) return m[1];

  m = String(value || "").match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (m && m[1]) return m[1];

  // Si ya vino solo el ID.
  value = value.replace(/^ID:/i, "").trim();
  value = value.replace(/^(CONDESCARGA|FULL):/i, "").trim();
  return value;
}

function folderHasImageFile_(folder) {
  try {
    var files=folder.getFiles();
    while(files.hasNext()){
      var mime=String(files.next().getMimeType()||"").toLowerCase();
      if(mime.indexOf("image/")===0||mime.indexOf("image")===0)return true;
    }
  } catch(_e) {}
  return false;
}

function parseAlbumFolder_(folder) {
  var originalName = folder.getName();
  var logicalName = originalName;
  var sourceFolderId = folder.getId();
  var bridgeFolderId = folder.getId();
  var downloadFolderId = "";
  var hasDownload = false;
  var bridgeHasOwnPhotos = false;

  // Sintaxis principal recomendada:
  // Nombre_Clave_Digital_Impresion_Pack_Opciones_ID:ID_O_LINK_FOTOS#DESCARGA#
  // Nombre_Clave_Digital_Impresion_Pack_Opciones_ID:ID_O_LINK_FOTOS#DESCARGA:ID_O_LINK_DESCARGA#
  // Todo lo que está entre ID: y # pertenece al ID/link, aunque tenga guiones bajos.
  var txt = String(originalName || "");
  var idIdx = txt.toUpperCase().lastIndexOf("_ID:");
  if (idIdx > -1) {
    bridgeHasOwnPhotos=folderHasImageFile_(folder);
    var beforeId = txt.substring(0, idIdx);
    var afterId = txt.substring(idIdx + 4); // después de _ID:
    var closeIdx = afterId.indexOf("#");
    var idPart = closeIdx > -1 ? afterId.substring(0, closeIdx) : afterId;
    var rest = closeIdx > -1 ? afterId.substring(closeIdx + 1) : "";

    var parsed = extractDriveFolderId_(idPart);
    /* Si la carpeta puente ya tiene fotos propias, nunca se reemplaza su origen
       por un ID incrustado que pudo quedar copiado o desactualizado. */
    if (parsed&&!bridgeHasOwnPhotos) sourceFolderId = parsed;
    logicalName = beforeId;

    // DESCARGA# usa el mismo ID. DESCARGA:otro# usa otro destino.
    var dMatch = String(rest || "").match(/DESCARGA(?::([^#]+))?#/i);
    if (dMatch) {
      hasDownload = true;
      downloadFolderId = dMatch[1] ? extractDriveFolderId_(dMatch[1]) : sourceFolderId;
    } else if (/^DESCARGA$/i.test(String(rest || "").trim())) {
      hasDownload = true;
      downloadFolderId = sourceFolderId;
    }
  } else if (/^ID:/i.test(txt) && txt.indexOf("#") > -1) {
    // Compatibilidad anterior: ID:ID_O_URL#Nombre_Clave_Digital_Impresion_Pack_FLAGS
    var idx = txt.indexOf("#");
    var idPart2 = txt.substring(3, idx);
    var parsed2 = extractDriveFolderId_(idPart2);
    if (parsed2) sourceFolderId = parsed2;
    logicalName = txt.substring(idx + 1);
  }

  logicalName = String(logicalName || "").trim();

  // Compatibilidad con marcas anteriores FULL/CONDESCARGA dentro del nombre lógico.
  var rawForClient = logicalName;
  var oldDl = String(rawForClient || "").match(/_(?:CONDESCARGA|FULL):([^_#]+.*)$/i);
  if (!hasDownload && oldDl && oldDl[1]) {
    hasDownload = true;
    downloadFolderId = extractDriveFolderId_(oldDl[1]);
  } else if (!hasDownload && /_(?:CONDESCARGA|FULL)$/i.test(rawForClient)) {
    hasDownload = true;
    downloadFolderId = sourceFolderId;
  }

  // Para el frontend mantenemos una marca interna compatible, aunque el usuario ya no escriba CONDESCARGA.
  if (hasDownload && downloadFolderId) {
    rawForClient = rawForClient.replace(/_(?:CONDESCARGA|FULL)(?::.*)?$/i, "");
    rawForClient = rawForClient + "_CONDESCARGA:" + downloadFolderId;
  }

  // Nombre limpio para calcular precios/productos:
  // quitamos controles de marca de agua/descarga, pero NO tocamos extras comerciales.
  var cleanForParse = logicalName;
  cleanForParse = cleanForParse.replace(/_(CONDESCARGA|FULL)[:#].*$/i, "");
  cleanForParse = cleanForParse.replace(/_(CONDESCARGA|FULL)$/i, "");
  cleanForParse = cleanForParse.replace(/_(SINLOGO_SINLOGO|LIBRE_LIBRE)$/i, "");
  cleanForParse = cleanForParse.replace(/_(SINLOGO|LIBRE)$/i, "");

  var parts = cleanForParse.split("_");
  var displayName = parts[0] || cleanForParse || originalName;
  var pass = parts[1] || "";
  var pDigital = Number(parts[2]) || 0;
  var pPrint = Number(parts[3]) || 0;

  var pFullToken = parts.length >= 5 ? String(parts[4] || "") : "0";
  var productConfig = parts.slice(5).join("_");
  if (pFullToken.indexOf(";") > -1) {
    var semiParts = pFullToken.split(";");
    pFullToken = semiParts.shift() || "0";
    productConfig = semiParts.join(";") + (productConfig ? ";" + productConfig : "");
  }
  var pFullRaw = Number(pFullToken);
  var pFull = isNaN(pFullRaw) ? 0 : pFullRaw;

  return {
    originalName: originalName,
    logicalName: logicalName,
    rawForClient: rawForClient,
    cleanForParse: cleanForParse,
    displayName: displayName,
    pass: pass,
    pDigital: pDigital,
    pPrint: pPrint,
    pFull: pFull,
    productConfig: productConfig,
    sourceFolderId: sourceFolderId,
    bridgeFolderId: bridgeFolderId,
    downloadFolderId: downloadFolderId,
    hasDownload: hasDownload,
    bridgeHasOwnPhotos: bridgeHasOwnPhotos,
    isExternal: sourceFolderId !== bridgeFolderId
  };
}

function getEventInfoByEffectiveFolderId_(folderId) {
  folderId = String(folderId || "");
  if (!folderId) return null;
  var root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  var folders = root.getFolders();
  var configMap = getAlbumConfigMap_();
  while (folders.hasNext()) {
    var f = folders.next();
    var info = parseAlbumFolder_(f);
    if (String(info.sourceFolderId) === folderId || String(info.bridgeFolderId) === folderId) {
      var cfg = applyAlbumConfig_(info, configMap);
      info.displayName = cfg.displayName;
      info.pass = cfg.pass;
      info.description = cfg.description;
      info.visible = cfg.visible;
      return info;
    }
  }
  return null;
}


function ensureAlbumConfigSheet_() {
  var ss = spSS_();
  var sh = ss.getSheetByName("Albumes_Tomauno") || ss.insertSheet("Albumes_Tomauno");
  var header = ["BridgeID","Visible","Titulo","Descripcion","Clave","Actualizado","Gestion","WhatsappVentas","PagoModo","AliasPago","LogoModo","LogoURL","Fotografo","PrecioDigital","PrecioImpresion","PrecioAlbum","OrigenFotos","SourceFolderID","ProductosJSON","ClaveReportes","ModeloComercial","TarifaMensual","ComisionPct","ComisionBase","FechaInicio","FechaVencimiento","AvisosExternos","EstadoAlbum","CarpetaPropia","MensajeVacio","Instagram","TelefonoPublico","DescargaCompleta","CBUPago","Talentos","Reacciones","DescargaConfigurada"];
  for (var i = 0; i < header.length; i++) {
    if (String(sh.getRange(1, i + 1).getValue() || "") !== header[i]) sh.getRange(1, i + 1).setValue(header[i]);
  }
  sh.setFrozenRows(1);
  return sh;
}

function sanitizeWhatsappConfig_(v) {
  if (Object.prototype.toString.call(v) === "[object Date]") return "";
  var d = String(v || "").replace(/\D/g, "");
  return (d.length >= 10 && d.length <= 14) ? d : "";
}

function getAlbumConfigMap_() {
  var map = {};
  var sh = ensureAlbumConfigSheet_();
  var last = sh.getLastRow();
  if (last < 2) return map;
  var rows = sh.getRange(2, 1, last - 1, 37).getValues();
  rows.forEach(function(r, i) {
    var id = String(r[0] || "").trim();
    if (!id) return;
    var visRaw = String(r[1] === "" ? "SI" : r[1]).toUpperCase().trim();
    map[id] = {
      row:i+2,
      visible:!(visRaw === "NO" || visRaw === "0" || visRaw === "FALSE" || visRaw === "OCULTO"),
      title:String(r[2] || "").trim(), description:String(r[3] || "").trim(), pass:String(r[4] || "").trim(),
      gestion:String(r[6] || "TOMAUNO").toUpperCase().trim() || "TOMAUNO",
      whatsappVentas:sanitizeWhatsappConfig_(r[7]), pagoModo:String(r[8] || "TOMAUNO").toUpperCase().trim() || "TOMAUNO",
      aliasPago:String(r[9] || "").trim(), logoModo:String(r[10] || "TOMAUNO").toUpperCase().trim() || "TOMAUNO",
      logoUrl:String(r[11] || "").trim(), fotografo:String(r[12] || "").trim(),
      pDigital:r[13] === "" ? null : Number(r[13]), pPrint:r[14] === "" ? null : Number(r[14]), pFull:r[15] === "" ? null : Number(r[15]),
      origenFotos:String(r[16]||"ROOT").toUpperCase(), sourceFolderId:String(r[17]||"").trim(), productosJson:String(r[18]||"").trim(), claveReportes:String(r[19]||"").trim(), modeloComercial:String(r[20]||"NINGUNO").toUpperCase(), tarifaMensual:Number(r[21]||0), comisionPct:Number(r[22]||0), comisionBase:String(r[23]||"TOTAL").toUpperCase(), fechaInicio:r[24]||"", fechaVencimiento:r[25]||"", avisosExternos:String(r[26]||"SI").toUpperCase()!=="NO", estadoAlbum:String(r[27]||"ACTIVO").toUpperCase(), carpetaPropia:String(r[28]||"NO").toUpperCase()==="SI", mensajeVacio:String(r[29]||"Muy pronto las fotografías").trim(), instagram:String(r[30]||"").trim(), telefonoPublico:sanitizeWhatsappConfig_(r[31]), descargaCompleta:String(r[32]||"NO").toUpperCase()==="SI", descargaConfigurada:String(r[36]||"").toUpperCase()==="SI"||String(r[32]||"").toUpperCase()==="SI", cbuPago:String(r[33]||"").replace(/\D/g,""), talentosEnabled:String(r[34]||"NO").toUpperCase()==="SI", reaccionesEnabled:String(r[35]||"NO").toUpperCase()==="SI"
    };
    if (map[id].gestion === "TOMAUNO") {
      if (!map[id].whatsappVentas) map[id].whatsappVentas = MI_WHATSAPP;
      if (!map[id].pagoModo) map[id].pagoModo = "TOMAUNO";
      if (!map[id].aliasPago) map[id].aliasPago = "tomaunoestudio";
    }
  });
  return map;
}

function applyAlbumConfig_(info, configMap) {
  var c = (configMap || {})[String(info.bridgeFolderId || "")] || null;
  /* Una carpeta ROOT conserva siempre el origen declarado en su propio nombre.
     SourceFolderID sólo puede reemplazarlo en álbumes EXTERNOS. */
  var effectiveSource=info.bridgeHasOwnPhotos?info.bridgeFolderId:((c&&c.origenFotos==="EXTERNO"&&c.sourceFolderId)?c.sourceFolderId:info.sourceFolderId);
  return {
    visible:c ? c.visible : true,
    displayName:c && c.title ? c.title : info.displayName,
    description:c ? c.description : "",
    pass:c && c.pass !== "" ? c.pass : info.pass,
    gestion:c ? c.gestion : "TOMAUNO", whatsappVentas:c ? (c.whatsappVentas || (c.gestion === "TOMAUNO" ? MI_WHATSAPP : "")) : MI_WHATSAPP, pagoModo:c ? c.pagoModo : "TOMAUNO",
    aliasPago:c ? (c.aliasPago || (c.gestion === "TOMAUNO" ? "tomaunoestudio" : "")) : "tomaunoestudio", logoModo:c ? c.logoModo : "TOMAUNO", logoUrl:c ? c.logoUrl : "", fotografo:c ? c.fotografo : "", instagram:c?c.instagram:"", telefonoPublico:c?c.telefonoPublico:"", configurado:!!c,
    pDigital:c && c.pDigital !== null && !isNaN(c.pDigital) ? c.pDigital : info.pDigital,
    pPrint:c && c.pPrint !== null && !isNaN(c.pPrint) ? c.pPrint : info.pPrint,
    pFull:c && c.pFull !== null && !isNaN(c.pFull) ? c.pFull : info.pFull,
    origenFotos:c?c.origenFotos:"ROOT", sourceFolderId:effectiveSource, productosJson:c?c.productosJson:"", claveReportes:c?c.claveReportes:"", modeloComercial:c?c.modeloComercial:"NINGUNO", tarifaMensual:c?c.tarifaMensual:0, comisionPct:c?c.comisionPct:0, comisionBase:c?c.comisionBase:"TOTAL", fechaInicio:c?c.fechaInicio:"", fechaVencimiento:c?c.fechaVencimiento:"", avisosExternos:c?c.avisosExternos:true, estadoAlbum:c?c.estadoAlbum:"ACTIVO", carpetaPropia:c?c.carpetaPropia:false, mensajeVacio:c?c.mensajeVacio:"Muy pronto las fotografías", instagram:c?c.instagram:"", telefonoPublico:c?c.telefonoPublico:"", descargaCompleta:!!(c&&c.descargaConfigurada&&c.descargaCompleta), cbuPago:c?c.cbuPago:"", talentosEnabled:c?c.talentosEnabled:false, reaccionesEnabled:c?c.reaccionesEnabled:false, configurado:!!c
  };
}

/* V125 - Estado público efectivo de descarga. Evita depender de una copia vieja del álbum en el navegador. */
function getAlbumDownloadStateV125_(bridgeId) {
  bridgeId=String(bridgeId||"").trim();
  if(!bridgeId)throw new Error("Falta identificar el álbum.");
  var map=getAlbumConfigMap_(),stored=map[bridgeId]||null,storedBridge=bridgeId;
  if(!stored){
    Object.keys(map).some(function(id){
      if(String(map[id].sourceFolderId||"")===bridgeId){stored=map[id];storedBridge=id;return true}
      return false
    });
  }
  var sourceId=String((stored&&stored.sourceFolderId)||bridgeId),info=null;
  try{info=parseAlbumFolder_(DriveApp.getFolderById(storedBridge))}catch(_bridgeError){}
  if(info&&String(info.sourceFolderId||"")&&String(info.sourceFolderId)!==String(info.bridgeFolderId||""))sourceId=String(info.sourceFolderId);
  var enabled=!!(stored&&stored.descargaConfigurada&&stored.descargaCompleta===true);
  if(!info)try{info=parseAlbumFolder_(DriveApp.getFolderById(sourceId))}catch(_e){throw _e}
  var target=String((info&&info.downloadFolderId)||(info&&info.sourceFolderId)||sourceId);
  return {
    success:true,
    bridgeId:storedBridge,
    enabled:enabled===true,
    folderId:String(target||info.sourceFolderId||bridgeId)
  };
}

function getAlbumVisibilityState_(bridgeId) {
  bridgeId=String(bridgeId||"").trim(); if(!bridgeId)throw new Error("Falta bridgeId.");
  var map=getAlbumConfigMap_(),cfg=map[bridgeId]||null;
  return {success:true,bridgeId:bridgeId,existsInConfig:!!cfg,row:cfg?cfg.row:0,visible:cfg?cfg.visible:true};
}

function validateBridgeAlbum_(bridgeId) { var map=getAlbumConfigMap_(); if(map[String(bridgeId||"")])return true; var root=DriveApp.getFolderById(ROOT_FOLDER_ID),folders=root.getFolders(); while(folders.hasNext()) if(String(folders.next().getId())===String(bridgeId)) return true; return false; }

function ensureAlbumConfigRow_(sh,map,bridgeId) {
  if(map[bridgeId]) return map[bridgeId].row;
  var row=sh.getLastRow()+1;
  sh.getRange(row,1,1,35).setValues([[bridgeId,"SI","","","",new Date(),"TOMAUNO","","TOMAUNO","","TOMAUNO","","","","","","ROOT","","","","NINGUNO",0,0,"TOTAL","","","SI","ACTIVO","NO","Muy pronto las fotografías","","","NO","","NO"]]);
  return row;
}

function setAlbumVisibility_(data) {
  var bridgeId=String(data.bridgeId||"").trim(),state=String(data.state||"").toUpperCase().trim();
  if(!bridgeId)throw new Error("Falta identificar el álbum.");
  if(state!=="VISIBLE"&&state!=="OCULTO")throw new Error("Estado de visibilidad inválido.");
  if(!validateBridgeAlbum_(bridgeId))throw new Error("El álbum no pertenece a la galería administrada.");
  var lock=LockService.getScriptLock();lock.waitLock(10000);
  try{var sh=ensureAlbumConfigSheet_(),map=getAlbumConfigMap_(),row=ensureAlbumConfigRow_(sh,map,bridgeId),visible=state==="VISIBLE";
    sh.getRange(row,2).setValue(visible?"SI":"NO");sh.getRange(row,6).setValue(new Date());SpreadsheetApp.flush();
    return {success:true,bridgeId:bridgeId,visible:visible,state:visible?"VISIBLE":"OCULTO"};
  }finally{try{lock.releaseLock()}catch(e){}}
}

function updateAlbumConfig_(data) {
  var bridgeId=String(data.bridgeId||"").trim(); if(!bridgeId)throw new Error("Falta identificar el álbum.");
  if(!validateBridgeAlbum_(bridgeId))throw new Error("El álbum no pertenece a la galería administrada.");
  var lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    var sh=ensureAlbumConfigSheet_(),map=getAlbumConfigMap_(),row=ensureAlbumConfigRow_(sh,map,bridgeId);
    if(data.hasOwnProperty("visible"))sh.getRange(row,2).setValue(data.visible?"SI":"NO");
    if(data.hasOwnProperty("title"))sh.getRange(row,3).setValue(String(data.title||"").trim());
    if(data.hasOwnProperty("description"))sh.getRange(row,4).setValue(String(data.description||"").trim());
    if(data.hasOwnProperty("pass"))sh.getRange(row,5).setValue(String(data.pass||"").trim());
    if(data.hasOwnProperty("gestion"))sh.getRange(row,7).setValue(String(data.gestion||"TOMAUNO").toUpperCase());
    if(data.hasOwnProperty("whatsappVentas"))sh.getRange(row,8).setValue(String(data.whatsappVentas||"").replace(/\D/g,""));
    if(data.hasOwnProperty("pagoModo"))sh.getRange(row,9).setValue(String(data.pagoModo||"TOMAUNO").toUpperCase());
    if(data.hasOwnProperty("aliasPago"))sh.getRange(row,10).setValue(String(data.aliasPago||"").trim());
    if(data.hasOwnProperty("logoModo"))sh.getRange(row,11).setValue(String(data.logoModo||"TOMAUNO").toUpperCase());
    if(data.hasOwnProperty("logoUrl"))sh.getRange(row,12).setValue(String(data.logoUrl||"").trim());
    if(data.hasOwnProperty("fotografo"))sh.getRange(row,13).setValue(String(data.fotografo||"").trim());
    if(data.hasOwnProperty("pDigital"))sh.getRange(row,14).setValue(data.pDigital===""?"":Number(data.pDigital||0));
    if(data.hasOwnProperty("pPrint"))sh.getRange(row,15).setValue(data.pPrint===""?"":Number(data.pPrint||0));
    if(data.hasOwnProperty("pFull"))sh.getRange(row,16).setValue(data.pFull===""?"":Number(data.pFull||0));
    if(data.hasOwnProperty("origenFotos"))sh.getRange(row,17).setValue(String(data.origenFotos||"ROOT").toUpperCase());
    if(data.hasOwnProperty("sourceFolderId"))sh.getRange(row,18).setValue(String(data.sourceFolderId||"").trim());
    if(data.hasOwnProperty("productosJson"))sh.getRange(row,19).setValue(String(data.productosJson||"").trim());
    if(data.hasOwnProperty("instagram"))sh.getRange(row,31).setValue(String(data.instagram||"").trim());
    if(data.hasOwnProperty("telefonoPublico"))sh.getRange(row,32).setValue(sanitizeWhatsappConfig_(data.telefonoPublico));
    if(data.hasOwnProperty("descargaCompleta")){sh.getRange(row,33).setValue(data.descargaCompleta?"SI":"NO");sh.getRange(row,37).setValue("SI");}
    if(data.hasOwnProperty("cbuPago"))sh.getRange(row,34).setValue(String(data.cbuPago||"").replace(/\D/g,""));
    if(data.hasOwnProperty("talentosEnabled"))sh.getRange(row,35).setValue(data.talentosEnabled?"SI":"NO");
    if(data.hasOwnProperty("reaccionesEnabled"))sh.getRange(row,36).setValue(data.reaccionesEnabled?"SI":"NO");
    if(data.hasOwnProperty("claveReportes"))sh.getRange(row,20).setValue(String(data.claveReportes||"").trim());
    if(data.hasOwnProperty("modeloComercial"))sh.getRange(row,21).setValue(String(data.modeloComercial||"NINGUNO").toUpperCase());
    if(data.hasOwnProperty("tarifaMensual"))sh.getRange(row,22).setValue(Number(data.tarifaMensual||0));
    if(data.hasOwnProperty("comisionPct"))sh.getRange(row,23).setValue(Number(data.comisionPct||0));
    if(data.hasOwnProperty("comisionBase"))sh.getRange(row,24).setValue(String(data.comisionBase||"TOTAL").toUpperCase());
    if(data.hasOwnProperty("fechaInicio"))sh.getRange(row,25).setValue(data.fechaInicio||"");
    if(data.hasOwnProperty("fechaVencimiento"))sh.getRange(row,26).setValue(data.fechaVencimiento||"");
    if(data.hasOwnProperty("avisosExternos"))sh.getRange(row,27).setValue(data.avisosExternos?"SI":"NO");
    if(data.hasOwnProperty("estadoAlbum"))sh.getRange(row,28).setValue(String(data.estadoAlbum||"ACTIVO").toUpperCase());
    if(data.hasOwnProperty("carpetaPropia"))sh.getRange(row,29).setValue(data.carpetaPropia?"SI":"NO");
    if(data.hasOwnProperty("mensajeVacio"))sh.getRange(row,30).setValue(String(data.mensajeVacio||"").trim());
    sh.getRange(row,6).setValue(new Date());SpreadsheetApp.flush();
    return {success:true,bridgeId:bridgeId};
  }finally{try{lock.releaseLock()}catch(e){}}
}

function getAlbumAdvancedConfig_(bridgeId) {
  bridgeId=String(bridgeId||"").trim(); if(!bridgeId)throw new Error("Falta bridgeId.");
  var map=getAlbumConfigMap_(),c=map[bridgeId]||{};
  return {success:true,bridgeId:bridgeId,config:c};
}

function getAlbumConfigByEventName_(eventName) {
  var root=DriveApp.getFolderById(ROOT_FOLDER_ID),folders=root.getFolders(),map=getAlbumConfigMap_();
  while(folders.hasNext()){
    var f=folders.next(),info=parseAlbumFolder_(f),cfg=applyAlbumConfig_(info,map);
    if(normTomauno_(cfg.displayName)===normTomauno_(eventName)||normTomauno_(info.displayName)===normTomauno_(eventName)) return cfg;
  }
  return null;
}

function ensureAlbumGroupsMembershipSheetV91_() {
  var ss = spSS_();
  var sh = ss.getSheetByName("Albumes_Grupos") || ss.insertSheet("Albumes_Grupos");
  var header = ["BridgeID","Grupo","Orden","Actualizado"];
  for (var i=0;i<header.length;i++) {
    if (String(sh.getRange(1,i+1).getValue() || "") !== header[i]) sh.getRange(1,i+1).setValue(header[i]);
  }
  sh.setFrozenRows(1);
  return sh;
}

function getAlbumGroupsMembershipMapV91_() {
  var sh = ensureAlbumGroupsMembershipSheetV91_();
  var map = {};
  if (sh.getLastRow() < 2) return map;
  var rows = sh.getRange(2,1,sh.getLastRow()-1,4).getValues();
  rows.forEach(function(r,i){
    var id = String(r[0] || "").trim();
    if (!id) return;
    map[id] = {
      row: i + 2,
      group: String(r[1] || "").trim(),
      order: Number(r[2] || 0) || 0
    };
  });
  return map;
}

function ensureAlbumGroupsMetaSheetV91_() {
  var ss = spSS_();
  var sh = ss.getSheetByName("Grupos_Tomauno") || ss.insertSheet("Grupos_Tomauno");
  var header = ["Grupo","Descripcion","Fecha","Fotografo","Instagram","WhatsApp","Orden","Actualizado","Visible","ClaveFotografo"];

  // Migración segura desde el esquema anterior:
  // A Grupo, B Descripcion, C Fecha, D Orden, E Actualizado
  var h4 = String(sh.getRange(1,4).getValue() || "");
  var h5 = String(sh.getRange(1,5).getValue() || "");
  if (h4 === "Orden" && h5 === "Actualizado" && sh.getLastRow() >= 2) {
    var n = sh.getLastRow() - 1;
    var old = sh.getRange(2,1,n,5).getValues();
    var migrated = old.map(function(r){
      return [r[0],r[1],r[2],"","", "", Number(r[3]||0)||0, r[4]||new Date(), true, ""];
    });
    sh.getRange(2,1,n,9).setValues(migrated);
  }

  for (var i=0;i<header.length;i++) {
    if (String(sh.getRange(1,i+1).getValue() || "") !== header[i]) sh.getRange(1,i+1).setValue(header[i]);
  }
  sh.setFrozenRows(1);
  return sh;
}

function getAlbumGroups_() {
  var sh = ensureAlbumGroupsMetaSheetV91_();
  var list = [], unique = {};
  if (sh.getLastRow() >= 2) {
    var rows = sh.getRange(2,1,sh.getLastRow()-1,10).getValues();
    rows.forEach(function(r){
      var name = String(r[0] || "").trim();
      if (!name) return;
      var item = {
        name: name,
        description: String(r[1] || "").trim(),
        date: String(r[2] || "").trim(),
        photographer: String(r[3] || "").trim(),
        instagram: String(r[4] || "").trim(),
        whatsapp: String(r[5] || "").trim(),
        order: Number(r[6] || 0) || 0,
        visible: !(r[8] === false || String(r[8] || "").toUpperCase() === "NO" || String(r[8] || "") === "0" || String(r[8] || "").toUpperCase() === "FALSE"),
        claveFotografo: String(r[9] || "").trim()
      }, key = name.toLocaleLowerCase();
      if (!unique[key]) {
        unique[key] = item;
        list.push(item);
      } else {
        var saved = unique[key];
        if (!saved.description && item.description) saved.description = item.description;
        if (!saved.date && item.date) saved.date = item.date;
        if (!saved.photographer && item.photographer) saved.photographer = item.photographer;
        if (!saved.instagram && item.instagram) saved.instagram = item.instagram;
        if (!saved.whatsapp && item.whatsapp) saved.whatsapp = item.whatsapp;
        saved.visible = item.visible;
        if (!saved.claveFotografo && item.claveFotografo) saved.claveFotografo = item.claveFotografo;
      }
    });
  }
  list.sort(function(a,b){
    if (a.order !== b.order) return a.order - b.order;
    return a.name.localeCompare(b.name);
  });
  return { success:true, groups:list };
}

function setAlbumsGroupV91_(data) {
  var ids = Array.isArray(data.bridgeIds) ? data.bridgeIds.map(function(x){return String(x||"").trim();}).filter(Boolean) : [];
  var group = String(data.group || "").trim();
  if (!ids.length) throw new Error("No hay álbumes seleccionados.");

  ids.forEach(function(id){
    if (!validateBridgeAlbum_(id)) throw new Error("Uno de los álbumes no pertenece a la galería administrada.");
  });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ensureAlbumGroupsMembershipSheetV91_();
    var map = getAlbumGroupsMembershipMapV91_();
    var keepGroups={};if(group)keepGroups[group]=true;

    ids.forEach(function(id){
      if(map[id]&&map[id].group)keepGroups[String(map[id].group)]=true;
      var row = map[id] ? map[id].row : sh.getLastRow() + 1;
      if (!map[id]) {
        sh.getRange(row,1,1,4).setValues([[id,"",0,new Date()]]);
        map[id] = {row:row};
      }
      sh.getRange(row,2).setValue(group);
      sh.getRange(row,4).setValue(new Date());
    });

    /* Los padres son entidades persistentes: no desaparecen al mover su último hijo. */
    var gsh=ensureAlbumGroupsMetaSheetV91_(),existing={};
    if(gsh.getLastRow()>1)gsh.getRange(2,1,gsh.getLastRow()-1,1).getValues().forEach(function(r){var n=String(r[0]||"").trim();if(n)existing[n]=true});
    Object.keys(keepGroups).forEach(function(name){if(!existing[name])gsh.appendRow([name,"","","","","",0,new Date(),true])});

    SpreadsheetApp.flush();
    return { success:true, updated:ids.length, group:group };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}


function setAlbumGroupVisibilityV99_(data) {
  var name = String(data.group || "").trim();
  if (!name) throw new Error("Falta el nombre del evento.");
  var visible = !(data.visible === false || String(data.visible).toLowerCase() === "false");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ensureAlbumGroupsMetaSheetV91_(), rowsFound = [], key=name.toLocaleLowerCase();
    if (sh.getLastRow() >= 2) {
      var names = sh.getRange(2,1,sh.getLastRow()-1,1).getValues();
      for (var i=0;i<names.length;i++) {
        if (String(names[i][0] || "").trim().toLocaleLowerCase() === key) rowsFound.push(i+2);
      }
    }
    if (!rowsFound.length) {
      var row = sh.getLastRow()+1;
      sh.getRange(row,1,1,9).setValues([[name,"","","","","",0,new Date(),visible]]);
    } else {
      rowsFound.forEach(function(row){sh.getRange(row,9).setValue(visible);sh.getRange(row,8).setValue(new Date())});
    }
    SpreadsheetApp.flush();
    return {success:true, group:name, visible:visible};
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

/* V128 - Elimina el padre completo y todos sus hijos con una única acción. */
function deleteAlbumGroupV128_(data) {
  var name=String(data.group||"").trim();
  if(!name)throw new Error("Falta identificar el álbum padre.");
  var lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    var msh=ensureAlbumGroupsMembershipSheetV91_(),ids=[],membershipRows=[];
    if(msh.getLastRow()>1){
      var memberships=msh.getRange(2,1,msh.getLastRow()-1,4).getValues(),groupKey=name.toLocaleLowerCase();
      memberships.forEach(function(r,i){if(String(r[1]||"").trim().toLocaleLowerCase()===groupKey){ids.push(String(r[0]||"").trim());membershipRows.push(i+2)}});
    }
    var groupKey=name.toLocaleLowerCase();
    var idSet={};ids.forEach(function(id){if(id)idSet[id]=true});
    var deletedOrders=0,ss=spSS_(),orders=ss.getSheetByName("Pedidos_Tomauno");
    if(orders&&orders.getLastRow()>1){ensureHeader_(orders);var width=orders.getLastColumn(),values=orders.getRange(2,1,orders.getLastRow()-1,width).getValues(),kept=values.filter(function(r){var remove=!!idSet[String(r[20]||"")];if(remove)deletedOrders++;return !remove});orders.getRange(2,1,values.length,width).clearContent();if(kept.length)orders.getRange(2,1,kept.length,width).setValues(kept)}
    var configs=getAlbumConfigMap_(),configRows=[];
    ids.forEach(function(id){var c=configs[id];if(c){configRows.push(c.row);if(c.carpetaPropia&&c.sourceFolderId&&!spIsSystemFolderV267_(c.sourceFolderId)){try{DriveApp.getFolderById(c.sourceFolderId).setTrashed(true)}catch(_e){}}}else if(!spIsSystemFolderV267_(id)){try{DriveApp.getFolderById(id).setTrashed(true)}catch(_e2){}}});
    var ash=ensureAlbumConfigSheet_();configRows.sort(function(a,b){return b-a}).forEach(function(row){ash.deleteRow(row)});
    membershipRows.sort(function(a,b){return b-a}).forEach(function(row){msh.deleteRow(row)});
    var gsh=ensureAlbumGroupsMetaSheetV91_();
    for(var row=gsh.getLastRow();row>=2;row--)if(String(gsh.getRange(row,1).getValue()||"").trim().toLocaleLowerCase()===groupKey)gsh.deleteRow(row);
    SpreadsheetApp.flush();
    return {success:true,group:name,deletedAlbums:ids.length,deletedOrders:deletedOrders};
  }finally{try{lock.releaseLock()}catch(_e){}}
}

function renameAlbumGroupV94_(data) {
  var oldName = String(data.oldName || "").trim();
  var newName = String(data.newName || "").trim();
  if (!oldName) throw new Error("Falta el nombre actual del grupo.");
  if (!newName) throw new Error("El nuevo título no puede quedar vacío.");
  if (oldName === newName) return {success:true, oldName:oldName, newName:newName};

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    // 1) actualizar membresías
    var msh = ensureAlbumGroupsMembershipSheetV91_();
    if (msh.getLastRow() >= 2) {
      var rows = msh.getRange(2,1,msh.getLastRow()-1,4).getValues();
      var changed = false;
      rows.forEach(function(r){
        if (String(r[1] || "").trim() === oldName) {
          r[1] = newName;
          r[3] = new Date();
          changed = true;
        }
      });
      if (changed) msh.getRange(2,1,rows.length,4).setValues(rows);
    }

    // 2) mover metadata al nuevo nombre
    var gsh = ensureAlbumGroupsMetaSheetV91_();
    var oldRow = 0, newRow = 0, oldVals = null;
    if (gsh.getLastRow() >= 2) {
      var grow = gsh.getRange(2,1,gsh.getLastRow()-1,9).getValues();
      for (var i=0;i<grow.length;i++) {
        var nm = String(grow[i][0] || "").trim();
        if (nm === oldName) { oldRow = i+2; oldVals = grow[i]; }
        if (nm === newName) newRow = i+2;
      }
    }

    if (oldVals) {
      var target = newRow || oldRow;
      gsh.getRange(target,1,1,9).setValues([[
        newName,
        oldVals[1],
        oldVals[2],
        oldVals[3],
        oldVals[4],
        oldVals[5],
        oldVals[6],
        new Date(),
        oldVals[8] === false ? false : true
      ]]);
      if (newRow && oldRow && newRow !== oldRow) gsh.deleteRow(oldRow);
    } else if (!newRow) {
      gsh.appendRow([newName,"","","","","",0,new Date(),true]);
    }

    SpreadsheetApp.flush();
    return {success:true, oldName:oldName, newName:newName};
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function saveAlbumGroupMetaV91_(data) {
  var name = String(data.group || "").trim();
  if (!name) throw new Error("Falta el nombre del evento o colección.");

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ensureAlbumGroupsMetaSheetV91_();
    var row = 0;
    if (sh.getLastRow() >= 2) {
      var names = sh.getRange(2,1,sh.getLastRow()-1,1).getValues();
      for (var i=0;i<names.length;i++) {
        if (String(names[i][0] || "").trim() === name) { row = i + 2; break; }
      }
    }
    if (!row) row = sh.getLastRow() + 1;

    var currentVisible = true;
    if (row <= sh.getLastRow()) currentVisible = sh.getRange(row,9).getValue() === false ? false : true;
    var photographerName = String(data.photographer || "").trim();
    var photographerKey = String(data.claveFotografo || "").trim();
    if (photographerKey) {
      var normalizedKey = normPhotographerKeyV201_(photographerKey);
      var groupRows = sh.getLastRow() >= 2 ? sh.getRange(2,1,sh.getLastRow()-1,10).getValues() : [];
      for (var gi=0; gi<groupRows.length; gi++) {
        var otherGroup = String(groupRows[gi][0] || "").trim();
        if (otherGroup && otherGroup === name) continue;
        var otherKey = normPhotographerKeyV201_(groupRows[gi][9]);
        if (otherKey && otherKey === normalizedKey) {
          var otherPhotographer = String(groupRows[gi][3] || "").trim();
          if (photographerName && otherPhotographer && normTomauno_(photographerName) !== normTomauno_(otherPhotographer))
            throw new Error("Esa clave ya pertenece a otro fotógrafo.");
        }
      }
      var cfgMapForKey = getAlbumConfigMap_();
      Object.keys(cfgMapForKey).forEach(function(k){
        var c = cfgMapForKey[k] || {};
        if (normPhotographerKeyV201_(c.claveReportes) === normalizedKey && photographerName && c.fotografo && normTomauno_(photographerName) !== normTomauno_(c.fotografo))
          throw new Error("Esa clave ya pertenece a otro fotógrafo.");
      });
    }
    sh.getRange(row,1,1,10).setValues([[
      name,
      String(data.description || "").trim(),
      String(data.date || "").trim(),
      photographerName,
      String(data.instagram || "").trim().replace(/^@/,""),
      String(data.whatsapp || "").trim(),
      Number(data.order || 0) || 0,
      new Date(),
      currentVisible,
      photographerKey
    ]]);

    SpreadsheetApp.flush();
    return {
      success:true,
      name:name,
      description:String(data.description || "").trim(),
      date:String(data.date || "").trim(),
      photographer:String(data.photographer || "").trim(),
      instagram:String(data.instagram || "").trim().replace(/^@/,""),
      whatsapp:String(data.whatsapp || "").trim(),
      claveFotografo:photographerKey
    };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}


function ensureExternalRootV109_(){
  var root=DriveApp.getFolderById(ROOT_FOLDER_ID), it=root.getFoldersByName("EXTERNOS");
  return it.hasNext()?it.next():root.createFolder("EXTERNOS");
}
function folderIdFromInputV109_(v){ return extractDriveFolderId_(String(v||"")) || String(v||"").trim(); }
function createAlbumV109_(d){
  var title=String(d.title||"").trim(); if(!title)throw new Error("Falta el nombre del álbum.");
  var gestion=String(d.gestion||"TOMAUNO").toUpperCase(), origen=String(d.origenFotos||"ROOT").toUpperCase();
  var folder=null, source="", own=false;
  if(origen==="EXTERNO") { source=folderIdFromInputV109_(d.sourceFolderId); if(!source)throw new Error("Pegá el enlace o ID de la carpeta externa."); DriveApp.getFolderById(source).getName(); }
  else {
    var parent=gestion==="EXTERNO"?ensureExternalRootV109_():DriveApp.getFolderById(ROOT_FOLDER_ID);
    if(gestion==="EXTERNO"&&String(d.fotografo||"").trim()){var fit=parent.getFoldersByName(String(d.fotografo).trim());parent=fit.hasNext()?fit.next():parent.createFolder(String(d.fotografo).trim());}
    folder=parent.createFolder(title); source=folder.getId(); own=true;
  }
  var bridge=folder?folder.getId():source, sh=ensureAlbumConfigSheet_(), row=sh.getLastRow()+1;
  var report=String(d.claveReportes||"").trim()||String(Math.floor(1000+Math.random()*9000));
  sh.getRange(row,35).setValue(d.talentosEnabled?"SI":"NO");
  sh.getRange(row,36).setValue(d.reaccionesEnabled?"SI":"NO");
  sh.getRange(row,37).setValue("SI");
  sh.getRange(row,1,1,34).setValues([[bridge,d.visible===false?"NO":"SI",title,String(d.description||""),String(d.pass||""),new Date(),gestion,sanitizeWhatsappConfig_(d.whatsappVentas)||(gestion==="TOMAUNO"?MI_WHATSAPP:""),String(d.pagoModo||(gestion==="TOMAUNO"?"TOMAUNO":"EXTERNO")).toUpperCase(),String(d.aliasPago||(gestion==="TOMAUNO"?"tomaunoestudio":"")),String(d.logoModo||"TOMAUNO").toUpperCase(),String(d.logoUrl||""),String(d.fotografo||""),Number(d.pDigital||0),Number(d.pPrint||0),Number(d.pFull||0),origen,source,String(d.productosJson||""),report,String(d.modeloComercial||"NINGUNO").toUpperCase(),Number(d.tarifaMensual||0),Number(d.comisionPct||0),String(d.comisionBase||"TOTAL").toUpperCase(),d.fechaInicio||"",d.fechaVencimiento||"",d.avisosExternos===false?"NO":"SI","ACTIVO",own?"SI":"NO",String(d.mensajeVacio||"Muy pronto las fotografías"),String(d.instagram||""),sanitizeWhatsappConfig_(d.telefonoPublico),d.descargaCompleta?"SI":"NO",String(d.cbuPago||"").replace(/\D/g,"")]]);
  SpreadsheetApp.flush();
  var group=String(d.group||"").trim();
  if(group)setAlbumsGroupV91_({bridgeIds:[bridge],group:group});
  return {success:true,bridgeId:bridge,sourceFolderId:source,folderUrl:"https://drive.google.com/drive/folders/"+source,claveReportes:report,group:group};
}
/* V259 · enlace directo: devuelve el álbum aunque esté oculto de la lista (se entra por el link). Los dados de baja no. */
function albumByIdV259_(id){
  id=String(id||"").trim();if(!id)throw new Error("Falta el álbum.");
  var evs=getEvents_(true).events||[];
  for(var i=0;i<evs.length;i++){if(String(evs[i].bridgeId||"")===id||String(evs[i].id||"")===id)return {success:true,event:evs[i]};}
  return {success:false,msg:"No encontramos ese álbum."};
}
/* V259 · texto para la vista previa del enlace (WhatsApp, Instagram…): solo nombre y descripción. */
function albumPreviewV259_(id){
  var r=albumByIdV259_(id);if(!r.success)return r;var e=r.event;
  return {success:true,name:String(e.displayName||e.name||""),description:String(e.description||""),protectedAlbum:!!e.pass};
}
/* V259 · enlace directo: devuelve el álbum aunque esté oculto de la lista (se entra por el link). Los dados de baja no. */
function albumByIdV259_(id){
  id=String(id||"").trim();if(!id)throw new Error("Falta el álbum.");
  var evs=getEvents_(true).events||[];
  for(var i=0;i<evs.length;i++){if(String(evs[i].bridgeId||"")===id||String(evs[i].id||"")===id)return {success:true,event:evs[i]};}
  return {success:false,msg:"No encontramos ese álbum."};
}
/* V259 · texto para la vista previa del enlace (WhatsApp, Instagram…): solo nombre y descripción. */
function albumPreviewV259_(id){
  var r=albumByIdV259_(id);if(!r.success)return r;var e=r.event;
  return {success:true,name:String(e.displayName||e.name||""),description:String(e.description||""),protectedAlbum:!!e.pass};
}
/* V259 · pedidos de un álbum (para descargarlos antes de borrarlo) */
function albumOrdersV259_(d){
  var id=String(d.bridgeId||"").trim(),os=spSS_().getSheetByName("Pedidos_Tomauno");
  if(!id||!os||os.getLastRow()<2)return {success:true,header:[],rows:[],paid:0};
  ensureHeader_(os);var w=Math.max(21,os.getLastColumn()),all=os.getRange(1,1,os.getLastRow(),w).getValues(),rows=[],paid=0;
  for(var i=1;i<all.length;i++){if(String(all[i][20]||"")===id){rows.push(all[i].map(function(v){return v instanceof Date?v.toISOString():v;}));if(String(all[i][9]||"").toUpperCase()==="PAGADO")paid++;}}
  return {success:true,header:all[0],rows:rows,paid:paid};
}
/* V259 · limpiar restos de galerías/álbumes ya borrados. Sin confirm:'LIMPIAR' solo informa. Los pedidos NUNCA se borran. */
function spCleanupV259_(d){
  var run=String(d.confirm||"")==="LIMPIAR",ss=spSS_(),report=[],gal={},alb={};
  var gs=ss.getSheetByName("GaleriasEspeciales_Tomauno");
  if(gs&&gs.getLastRow()>1)gs.getRange(2,1,gs.getLastRow()-1,1).getValues().forEach(function(r){if(r[0])gal[String(r[0])]=1;});
  var cfg=getAlbumConfigMap_();Object.keys(cfg).forEach(function(k){alb[k]=1;var c=cfg[k];if(c&&c.id)alb[String(c.id)]=1;});
  var evs=d.events||(getEvents_(true).events)||[];evs.forEach(function(e){if(e.bridgeId)alb[String(e.bridgeId)]=1;if(e.id)alb[String(e.id)]=1;});
  var evIds={};evs.forEach(function(e){if(e.bridgeId)evIds[String(e.bridgeId)]=1;if(e.id)evIds[String(e.id)]=1;});
  var cfgHuerf=[];
  Object.keys(cfg).forEach(function(k){var c=cfg[k];if(!c||evIds[k]||(c.id&&evIds[String(c.id)]))return;var fid=c.sourceFolderId||k,gone=false;
    try{var ff=DriveApp.getFolderById(fid);gone=typeof ff.isTrashed==='function'&&ff.isTrashed();}catch(eF){gone=true;}
    if(gone){cfgHuerf.push(c);delete alb[k];if(c.id)delete alb[String(c.id)];}});
  report.push({hoja:"Configuraciones de álbumes sin carpeta",filas:Object.keys(cfg).length,restos:cfgHuerf.length});
  if(run&&cfgHuerf.length){var ash=ensureAlbumConfigSheet_();cfgHuerf.map(function(c){return c.row}).sort(function(a,b){return b-a}).forEach(function(rw){ash.deleteRow(rw);});}
  function clean(name,col,valid,label){
    var sh=ss.getSheetByName(name);if(!sh||sh.getLastRow()<2)return;
    var n=sh.getLastRow()-1,vals=sh.getRange(2,col+1,n,1).getValues(),bad=0;
    vals.forEach(function(r){var v=String(r[0]||"");if(v&&!valid[v])bad++;});
    if(bad&&run)spFilterRowsV243_(sh,function(r){var v=String(r[col]||"");return !v||valid[v];});
    report.push({hoja:label||name,filas:n,restos:bad});
  }
  if(!d.albumsOnly){
  var lista=[["GaleriasEspecialesFotos_Tomauno","Fotos de galerías"],["GaleriasEspecialesFotografos_Tomauno","Modelos / fotógrafos"],["GaleriasEspecialesVotos_Tomauno","Votos"],["GaleriasEspecialesReacciones_Tomauno","Reacciones de galerías"],["GaleriasEspecialesDescargas_Tomauno","Descargas"],["GaleriasEspecialesEtiquetas_Tomauno","Etiquetas"],["GaleriasEspecialesContactos_Tomauno","Contactos"],["GaleriasEspecialesSolicitudes_Tomauno","Solicitudes de baja"],["GaleriasEspecialesCastings_Tomauno","Castings"]];
  lista.forEach(function(x){clean(x[0],1,gal,x[1]);});
  var cs=ss.getSheetByName("GaleriasEspecialesCastings_Tomauno"),cid={};
  if(cs&&cs.getLastRow()>1)cs.getRange(2,1,cs.getLastRow()-1,2).getValues().forEach(function(r){if(r[0]&&gal[String(r[1])])cid[String(r[0])]=1;});
  [["GaleriasEspecialesPostulaciones_Tomauno","Postulaciones"],["GaleriasEspecialesProfesionales_Tomauno","Profesionales de casting"],["GaleriasEspecialesSelecciones_Tomauno","Selecciones de casting"]].forEach(function(x){clean(x[0],1,cid,x[1]);});
  clean("Galerias_Uploads_Actividad",2,gal,"Registro de subidas");
  }
  clean("Reacciones_Tomauno",0,alb,"Reacciones de álbumes");
  clean("Visitas_Tomauno",2,alb,"Visitas de álbumes");
  var po=ss.getSheetByName("Pedidos_Tomauno"),sinAlbum=0;
  if(po&&po.getLastRow()>1)po.getRange(2,21,po.getLastRow()-1,1).getValues().forEach(function(r){var v=String(r[0]||"");if(v&&!alb[v])sinAlbum++;});
  SpreadsheetApp.flush();
  return {success:true,run:run,report:report,pedidosDeAlbumesBorrados:sinAlbum};
}
function deleteAlbumV109_(d){
  var id=String(d.bridgeId||"").trim(), confirm=String(d.confirm||""); if(confirm!=="ELIMINAR")throw new Error("Confirmación inválida.");
  if(!id)throw new Error("Falta indicar el álbum.");
  if(spIsSystemFolderV267_(id))throw new Error("Esta carpeta es del sistema (galerías especiales, externos o la carpeta principal) y no se puede eliminar como si fuera un álbum.");
  var ss=spSS_(), keepOrders=String(d.keepOrders||"")==="SI", map=getAlbumConfigMap_(), c=map[id], trashed=false, deletedOrders=0;
  /* 1) carpeta de Drive: se decide ANTES de tocar la planilla */
  var force=String(d.force||"")==="SI";
  if(c&&c.carpetaPropia&&c.sourceFolderId){
    var pf=null;try{pf=DriveApp.getFolderById(c.sourceFolderId)}catch(ep){pf=null}
    if(pf&&!spIsSystemFolderV267_(c.sourceFolderId)){
      var pt=false;try{pt=typeof pf.isTrashed==="function"&&pf.isTrashed();}catch(ep2){}
      if(!pt){
        var pvac=!pf.getFiles().hasNext()&&!pf.getFolders().hasNext();
        if(!pvac&&!force){
          var pn=0;try{var pit=pf.getFiles();while(pit.hasNext()&&pn<500){pit.next();pn++;}}catch(ep3){}
          var purl="";try{purl=pf.getUrl()}catch(ep4){}
          return {success:true,needsForce:true,msg:"La carpeta del álbum tiene contenido ("+pf.getName()+").",folderName:String(pf.getName()||""),folderUrl:purl,files:pn};
        }
        try{pf.setTrashed(true);trashed=true}catch(ep5){}
      }
    }
  }
  else{
    var f=null;try{f=DriveApp.getFolderById(id)}catch(e1){f=null}
    if(f){
      var yaPapelera=false;try{yaPapelera=typeof f.isTrashed==="function"&&f.isTrashed();}catch(e4){}
      if(!yaPapelera){
        var vacia=!f.getFiles().hasNext()&&!f.getFolders().hasNext();
        if(vacia){try{f.setTrashed(true);trashed=true}catch(e2){}}
        else{
          var enRaiz=false;try{var ps=f.getParents();while(ps.hasNext()){if(ps.next().getId()===ROOT_FOLDER_ID){enRaiz=true;break;}}}catch(e5){}
          if(enRaiz){
            if(!force){
              var nf=0;try{var it=f.getFiles();while(it.hasNext()&&nf<500){it.next();nf++;}}catch(e6){}
              var url="";try{url=f.getUrl()}catch(e7){}
              return {success:true,needsForce:true,msg:"La carpeta de tu Drive tiene contenido ("+f.getName()+").",folderName:String(f.getName()||""),folderUrl:url,files:nf};
            }
            try{f.setTrashed(true);trashed=true}catch(e8){}
          }
        }
      }
    }
  }
  /* 2) pedidos (lectura en bloque: rápido aunque haya miles de filas) */
  var os=ss.getSheetByName("Pedidos_Tomauno");
  if(!keepOrders&&os&&os.getLastRow()>1){ensureHeader_(os);var col=os.getRange(2,21,os.getLastRow()-1,1).getValues(),rows=[];col.forEach(function(r,i){if(String(r[0]||"")===id)rows.push(i+2);});for(var k=rows.length-1;k>=0;k--){os.deleteRow(rows[k]);deletedOrders++;}}
  /* 3) pertenencia a grupos */
  try{var gm=ensureAlbumGroupsMembershipSheetV91_();if(gm.getLastRow()>1){var gcol=gm.getRange(2,1,gm.getLastRow()-1,1).getValues(),grs=[];gcol.forEach(function(r,i){if(String(r[0])===id)grs.push(i+2);});for(var q=grs.length-1;q>=0;q--)gm.deleteRow(grs[q]);}}catch(e3){}
  /* 4) reacciones y visitas */
  try{var _rs=ss.getSheetByName("Reacciones_Tomauno");if(_rs)spFilterRowsV243_(_rs,function(r){return String(r[0])!==id;});}catch(e){}
  try{var _vs=ss.getSheetByName("Visitas_Tomauno");if(_vs)spFilterRowsV243_(_vs,function(r){return String(r[2])!==id;});}catch(e){}
  /* 5) configuración del álbum (si no existía, igual queda eliminado) */
  if(c){ensureAlbumConfigSheet_().deleteRow(c.row);}
  return {success:true,deletedOrders:deletedOrders,keptOrders:keepOrders,trashed:trashed,sinConfig:!c};
}
function parseProductsJsonV109_(s){try{var a=JSON.parse(String(s||"[]"));return Array.isArray(a)?a:[]}catch(e){return []}}
function dedupeProductsV109_(products){
  var seen={}, out=[];
  (products||[]).slice().reverse().forEach(function(p){
    var label=String(p&&p.label||""), normalized=normalizeProductLabel_(label), match=normalized.match(/(10|13|15|20|21|30|45)\s*x?\s*(10|13|15|18|20|21|30|45)/);
    var key=(String(p&&p.type||"").toLowerCase()==="impresion"&&match)?"impresion:"+match[1]+"x"+match[2]:normalized;
    if(!key||seen[key])return;seen[key]=true;out.unshift(p);
  });
  return out;
}
function getExternalSummaryV109_(){
  var orders=getOrders_(), map=getAlbumConfigMap_(), today=Utilities.formatDate(new Date(),Session.getScriptTimeZone()||"America/Argentina/Buenos_Aires","yyyy-MM-dd"), out={success:true,today:today,totalToday:0,externalToday:0,photographers:{},expiring:[]};
  orders.forEach(function(o){var d=new Date(o.fecha), k=isNaN(d)?"":Utilities.formatDate(d,Session.getScriptTimeZone()||"America/Argentina/Buenos_Aires","yyyy-MM-dd");if(k!==today)return;out.totalToday++;var c=map[String(o.bridgeId||"")]||null;if(c&&c.gestion==="EXTERNO"){out.externalToday++;var n=c.fotografo||"Sin fotógrafo";if(!out.photographers[n])out.photographers[n]={orders:0,total:0};out.photographers[n].orders++;out.photographers[n].total+=Number(o.total||0);}});
  Object.keys(map).forEach(function(id){var c=map[id];if(c.gestion!=="EXTERNO"||!c.fechaVencimiento)return;var dt=new Date(c.fechaVencimiento);if(!isNaN(dt)){var days=Math.ceil((dt-new Date())/86400000);if(days<=15)out.expiring.push({bridgeId:id,title:c.title,fotografo:c.fotografo,days:days,fecha:c.fechaVencimiento});}});return out;
}
function getEvents_(includeHidden) {
  var _T0=Date.now();var root=DriveApp.getFolderById(ROOT_FOLDER_ID), folders=root.getFolders(), list=[], seen={}, configMap=getAlbumConfigMap_(), groupMapV91=getAlbumGroupsMembershipMapV91_();var _T1=Date.now();
  function pushInfo(info){var cfg=applyAlbumConfig_(info,configMap); if(cfg.estadoAlbum==="BAJA"||(!includeHidden&&!cfg.visible))return; var prods=buildProducts_(cfg.pDigital,cfg.pPrint,cfg.pFull,info.productConfig);parseProductsJsonV109_(cfg.productosJson).forEach(function(x){if(x&&x.label){var xt=String(x.type||"").toLowerCase(),xm=String(x.mode||"cant").toLowerCase();prods.push({label:String(x.label),price:Number(x.price||0),perPhoto:false,includesDigital:xt==="impresion",selectionOnly:false,isFullAlbum:false,mode:xm,type:xt,quantityExtra:xm==="cant",extraProduct:true});}});prods=dedupeProductsV109_(prods); list.push({rawName:info.rawForClient,displayName:cfg.displayName,baseDisplayName:info.displayName,description:cfg.description,pass:cfg.pass,visible:cfg.visible,pDigital:cfg.pDigital,pPrint:cfg.pPrint,pFull:cfg.pFull,products:prods,gestion:cfg.gestion,whatsappVentas:cfg.whatsappVentas,pagoModo:cfg.pagoModo,aliasPago:cfg.aliasPago,cbuPago:cfg.cbuPago,logoModo:cfg.logoModo,logoUrl:cfg.logoUrl,fotografo:cfg.fotografo,id:cfg.sourceFolderId||info.sourceFolderId,bridgeId:info.bridgeFolderId,isExternal:cfg.origenFotos==="EXTERNO"||info.isExternal,origenFotos:cfg.origenFotos,claveReportes:cfg.claveReportes,modeloComercial:cfg.modeloComercial,tarifaMensual:cfg.tarifaMensual,comisionPct:cfg.comisionPct,fechaVencimiento:cfg.fechaVencimiento,avisosExternos:cfg.avisosExternos,mensajeVacio:cfg.mensajeVacio,instagram:cfg.instagram,telefonoPublico:cfg.telefonoPublico,descargaCompleta:cfg.descargaCompleta,configurado:cfg.configurado,group:groupMapV91[info.bridgeFolderId]?groupMapV91[info.bridgeFolderId].group:"",order:groupMapV91[info.bridgeFolderId]?groupMapV91[info.bridgeFolderId].order:0});seen[String(info.bridgeFolderId)]=true;}
  while(folders.hasNext()){var f=folders.next(),folderName=String(f.getName()||"").trim().toUpperCase();if(["EXTERNOS","ESTUDIANTINA_POSADAS_2026","BORRADOS","GALERIAS_ESPECIALES"].indexOf(folderName)>=0)continue;pushInfo(parseAlbumFolder_(f));}
  Object.keys(configMap).forEach(function(id){if(seen[id])return;var c=configMap[id];if(!c.sourceFolderId)return;try{var sf=DriveApp.getFolderById(c.sourceFolderId);try{if(typeof sf.isTrashed==='function'&&sf.isTrashed())return;}catch(_t){}pushInfo({rawForClient:c.title||sf.getName(),displayName:c.title||sf.getName(),pass:c.pass||"",pDigital:c.pDigital||0,pPrint:c.pPrint||0,pFull:c.pFull||0,productConfig:"",sourceFolderId:c.sourceFolderId,bridgeFolderId:id,isExternal:c.origenFotos==="EXTERNO"});}catch(e){}});
  list.forEach(function(a){var c=configMap[String(a.bridgeId||"")]||{};a.talentosEnabled=!!c.talentosEnabled;a.reaccionesEnabled=!!c.reaccionesEnabled;});
  list.sort(function(a,b){var ao=Number(a.order||0),bo=Number(b.order||0);if(ao!==bo)return ao-bo;return a.displayName.localeCompare(b.displayName);});return {success:true,events:list,_t:{inicioMs:_T1-_T0,totalMs:Date.now()-_T0,albumes:list.length}};
}

function buildProducts_(pDigital, pPrint, pFull, productConfig) {
  var products = [];
  products.push({ label:"Descargas Digitales", price:Number(pDigital || 0), perPhoto:true, includesDigital:false, selectionOnly:false, isFullAlbum:false, type:"digital" });
  products.push({ label:"Impresiones 15x21", price:Number(pPrint || 0), perPhoto:true, includesDigital:true, selectionOnly:false, isFullAlbum:false, type:"impresion", generatedBase:true });
  products.push({ label:"Selección para edición / fotolibro", price:0, perPhoto:false, includesDigital:false, selectionOnly:true, isFullAlbum:false, type:"seleccion" });
  if (Number(pFull) > 0 || Number(pFull) === -1) products.push({ label:"PACK ÁLBUM COMPLETO", price:Number(pFull) === -1 ? 0 : Number(pFull), perPhoto:false, includesDigital:true, selectionOnly:false, isFullAlbum:true, type:"album" });

  // Extras configurados por nombre de carpeta.
  parseExtraProducts_(productConfig).forEach(function(extra) {
    products.push(extra);
  });

  // Extras globales desde la hoja Productos_Tomauno.
  // Columnas esperadas: A Nombre, B Precio, C Modo opcional.
  // Si C está vacío, el modo por defecto es "cant" para que el cliente elija cantidad.
  // Los productos sin precio se ignoran como extra; esto permite dejar "Impresion 15x21" sin precio
  // porque ya se calcula con el precio configurado en cada álbum.
  getCatalogProducts_(pPrint).forEach(function(extra) {
    if (!productAlreadyExists_(products, extra.label)) products.push(extra);
  });

  return products;
}

function productAlreadyExists_(products, label) {
  var key = normalizeProductLabel_(label);
  return products.some(function(p){
    return normalizeProductLabel_(p.label) === key ||
      (isPrint15Product_(p.label) && isPrint15Product_(label));
  });
}

function normalizeProductLabel_(s) {
  return String(s || "").toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

function isPrint15Product_(label) {
  var k = normalizeProductLabel_(label);
  return k.indexOf("impres") > -1 && k.indexOf("15") > -1 && k.indexOf("21") > -1;
}

function getCatalogProducts_(pPrint) {
  var out = [];
  try {
    var ss = spSS_();
    var sh = ss.getSheetByName("Productos_Tomauno");
    if (!sh) return out;
    var last = sh.getLastRow();
    if (last < 2) return out;
    var values = sh.getRange(2, 1, last - 1, Math.min(3, sh.getLastColumn())).getValues();
    values.forEach(function(r){
      var label = String(r[0] || "").trim();
      if (!label) return;
      var price = Number(r[1] || 0);
      var mode = String(r[2] || "cant").trim().toLowerCase();

      // Caso especial: si en Productos_Tomauno está "Impresion 15x21" sin precio,
      // usa el precio de impresión del álbum activo.
      if ((!price || isNaN(price)) && isPrint15Product_(label)) price = Number(pPrint || 0);

      // Si sigue sin precio, no lo mostramos para evitar productos incompletos.
      if (!price || isNaN(price)) return;
      addExtraProduct_(out, label, price, mode);
    });
  } catch(e) {}
  return out;
}


function parseExtraProducts_(productConfig) {
  var out = [];
  productConfig = String(productConfig || "").trim();
  if (!productConfig) return out;

  // Formato avanzado: 10x15:2500:foto;Fotolibro:70000:fijo
  if (productConfig.indexOf(":") > -1 || productConfig.indexOf(";") > -1) {
    productConfig.split(";").forEach(function(item) {
      item = String(item || "").trim();
      if (!item) return;
      var p = item.split(":");
      addExtraProduct_(out, p[0], p[1], p[2] || "foto");
    });
    return out;
  }

  // Formato simple por pares:
  // _Fotolibro_70000_10x15_2500
  var parts = productConfig.split("_").filter(function(x){ return String(x).trim() !== ""; });
  for (var i = 0; i < parts.length; i += 2) {
    addExtraProduct_(out, parts[i], parts[i + 1], "fijo");
  }
  return out;
}

function addExtraProduct_(out, label, priceRaw, mode) {
  label = String(label || "").trim();
  if (!label) return;
  var price = Number(priceRaw || 0);
  mode = String(mode || "foto").trim().toLowerCase();

  out.push({
    label: label,
    price: isNaN(price) ? 0 : price,
    perPhoto: mode === "foto",
    includesDigital: label.toLowerCase().indexOf("impres") > -1,
    selectionOnly: price === 0 && mode === "fijo",
    isFullAlbum: false,
    quantityExtra: mode === "cant",
    extraProduct: true
  });
}


function refreshAlbumPhotosV109_(data) {
  var bridgeId = String(data && data.bridgeId || "").trim();
  if (!bridgeId) throw new Error("Falta BridgeID");
  var cfg = getAlbumConfigMap_()[bridgeId] || null;
  var folderId = cfg && cfg.sourceFolderId ? String(cfg.sourceFolderId).trim() : bridgeId;
  if (!folderId) throw new Error("No se encontró la carpeta del álbum");
  // Validar acceso antes de borrar la caché.
  DriveApp.getFolderById(folderId).getName();
  CacheService.getScriptCache().remove('photos_meta_v50_' + folderId);
  return { success:true, bridgeId:bridgeId, folderId:folderId, msg:'Caché de fotos actualizada' };
}

function getPhotoMetaList_(folderId) {
  var cache = CacheService.getScriptCache();
  var key = 'photos_meta_v50_' + folderId;
  var cached = cache.get(key);
  if (cached) {
    try { return JSON.parse(cached); } catch(e) {}
  }
  var folder = DriveApp.getFolderById(folderId);
  var files = folder.getFiles();
  var list = [];
  while (files.hasNext()) {
    var f = files.next();
    var mime = f.getMimeType();
    if (!mime || mime.indexOf('image') === -1) continue;
    var id = f.getId();
    list.push({ id:id, name:f.getName() });
  }
  list.sort(function(a, b) { return String(a.name || '').localeCompare(String(b.name || ''), undefined, { numeric:true, sensitivity:'base' }); });
  try { cache.put(key, JSON.stringify(list), 1800); } catch(e) {}
  return list;
}

function photoDto_(m) {
  return {
    id: m.id,
    name: m.name,
    urlWeb: 'https://lh3.googleusercontent.com/d/' + m.id + '=w1000',
    urlThumb: 'https://lh3.googleusercontent.com/d/' + m.id + '=w220',
    urlFull: 'https://drive.google.com/uc?export=download&id=' + m.id
  };
}

function getPhotosPaged_(folderId, offset, limit) {
  offset = Math.max(0, Number(offset || 0));
  limit = Math.max(1, Math.min(150, Number(limit || 100)));
  var meta = getPhotoMetaList_(folderId);
  var slice = meta.slice(offset, offset + limit);
  var photos = slice.map(photoDto_);
  return {
    success: true,
    photos: photos,
    hasMore: (offset + photos.length) < meta.length,
    nextOffset: offset + photos.length,
    loaded: offset + photos.length,
    total: meta.length
  };
}

function getPhotos_(folderId) {
  return getPhotoMetaList_(folderId).map(photoDto_);
}

function submitOrder_(data) {
  var ss = spSS_();
  var sheet = ss.getSheetByName("Pedidos_Tomauno") || ss.insertSheet("Pedidos_Tomauno");
  ensureHeader_(sheet);
  var photoNames = Array.isArray(data.photoNames) ? data.photoNames : (data.photoNames ? String(data.photoNames).split(/\s*,\s*/) : []);
  var rawPhotos = Array.isArray(data.photos) ? data.photos : (data.photos ? String(data.photos).split(/[\n,;|]+/) : []);
  var photos = rawPhotos.map(function(p) {
    if (p && typeof p === 'object') return String(p.id || p.fileId || p.photoId || p.name || p.fileName || '').trim();
    return String(p || '').trim();
  }).filter(function(id) { return !!id; });
  var channel = String(data.paymentChannel || "MANUAL").toUpperCase();
  sheet.appendRow([
    new Date(), data.name || "", data.phone || "", data.eventName || "", data.orderType || "",
    photos.length, Number(data.total || 0), photoNames.join(", "), data.notes || "Sin observaciones",
    "PENDIENTE", "PENDIENTE", "", photos.join(","),
    "", "", "", "", "", "", channel, String(data.bridgeId||""), "", ""
  ]);
  var albumCfg = null;
  if (data.bridgeId) albumCfg = getAlbumConfigMap_()[String(data.bridgeId)] || null;
  if (!albumCfg) albumCfg = getAlbumConfigByEventName_(data.eventName || "");
  if(albumCfg){var lr=sheet.getLastRow();sheet.getRange(lr,22).setValue(albumCfg.fotografo||"");sheet.getRange(lr,23).setValue(albumCfg.gestion||"TOMAUNO");}
  var wa = albumCfg && albumCfg.whatsappVentas ? albumCfg.whatsappVentas : MI_WHATSAPP;
  return { success:true, whatsappNumber:wa, row:sheet.getLastRow(), gestion:albumCfg ? albumCfg.gestion : "TOMAUNO", pagoModo:albumCfg ? albumCfg.pagoModo : "TOMAUNO" };
}

function ensureHeader_(sheet) {
  var header = [
    "Fecha","Cliente","WhatsApp","Evento","Tipo","Cantidad","Total","Fotos","Observaciones",
    "Pago","Entrega","ClaveDescarga","FotoIDs",
    "MPPreferenceID","MPPaymentID","MPStatus","MPMonto","MPFechaPago","MPMetodo","CanalPago","BridgeID","Fotografo","Gestion"
  ];
  var lastColumn = Math.max(sheet.getLastColumn(), header.length);
  var existing = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  for (var i = 0; i < header.length; i++) if (existing[i] !== header[i]) sheet.getRange(1, i + 1).setValue(header[i]);
  sheet.setFrozenRows(1);
}

function getOrders_() {
  var ss = spSS_();
  var sheet = ss.getSheetByName("Pedidos_Tomauno");
  if (!sheet) return [];
  ensureHeader_(sheet);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(2, 1, last - 1, Math.max(23, sheet.getLastColumn())).getValues();

  // Resolver el fotógrafo también para pedidos históricos que se registraron
  // antes de incorporar el campo Fotografo a Pedidos_Tomauno.
  var cfgMap = getAlbumConfigMap_();
  var membership = getAlbumGroupsMembershipMapV91_();
  var groupMeta = {};
  try {
    var metaSh = ensureAlbumGroupsMetaSheetV91_();
    if (metaSh.getLastRow() >= 2) {
      metaSh.getRange(2,1,metaSh.getLastRow()-1,10).getValues().forEach(function(x){
        var gn = String(x[0] || '').trim();
        if (gn) groupMeta[gn] = {photographer:String(x[3]||'').trim(), key:String(x[9]||'').trim()};
      });
    }
  } catch(e) {}

  var eventMap = {};
  Object.keys(cfgMap).forEach(function(id){
    var c = cfgMap[id] || {};
    var title = String(c.title || '').trim();
    if (title) eventMap[normTomauno_(title)] = { fotografo:String(c.fotografo||'').trim(), bridgeId:id, group:(membership[id] ? String(membership[id].group||'').trim() : '') };
  });

  function resolvePhotographer(r) {
    var direct = String(r[21] || '').trim();
    if (direct) return direct;
    var bridge = String(r[20] || '').trim();
    var cfg = bridge ? (cfgMap[bridge] || null) : null;
    if (cfg && String(cfg.fotografo || '').trim()) return String(cfg.fotografo).trim();
    if (bridge && membership[bridge]) {
      var group = String(membership[bridge].group || '').trim();
      if (group && groupMeta[group] && groupMeta[group].photographer) return String(groupMeta[group].photographer).trim();
    }
    var ev = eventMap[normTomauno_(r[3])] || null;
    if (ev) {
      if (String(ev.fotografo || '').trim()) return String(ev.fotografo).trim();
      var eg = String(ev.group || '').trim();
      if (eg && groupMeta[eg] && groupMeta[eg].photographer) return String(groupMeta[eg].photographer).trim();
    }
    return 'TOMAUNO';
  }

  return values.map(function(r, i) {
    return {
      row:i+2, fecha:r[0], cliente:r[1], whatsapp:r[2], evento:r[3], tipo:r[4], cantidad:r[5],
      total:r[6], fotos:r[7], observaciones:r[8], pago:r[9] || "PENDIENTE",
      entrega:r[10] || "PENDIENTE", clave:r[11] || "", fotoIds:r[12] || "",
      mpPreferenceId:r[13] || "", mpPaymentId:r[14] || "", mpStatus:r[15] || "",
      mpMonto:r[16] || "", mpFechaPago:r[17] || "", mpMetodo:r[18] || "", canalPago:r[19] || "MANUAL",
      bridgeId:r[20]||"", fotografo:resolvePhotographer(r), gestion:r[22]||"TOMAUNO"
    };
  }).reverse();
}

function updateOrder_(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = spSS_();
    var sheet = ss.getSheetByName("Pedidos_Tomauno");
    if (!sheet) throw new Error("No existe hoja Pedidos_Tomauno");
    ensureHeader_(sheet);
    var row = Number(data.row);
    var last = sheet.getLastRow();
    if (!row || row < 2 || row > last) throw new Error("Fila inválida");
    if (data.pago) {
      sheet.getRange(row, 10).setValue(String(data.pago).toUpperCase());
      if (String(data.pago).toUpperCase() === "PAGADO") {
        var currentCode = sheet.getRange(row, 12).getValue();
        var eventName = sheet.getRange(row, 4).getValue();
        var cfgOrder = getAlbumConfigByEventName_(eventName);
        var isExternalOrder = cfgOrder && String(cfgOrder.gestion||"TOMAUNO").toUpperCase()==="EXTERNO";
        if (!currentCode && !isExternalOrder) sheet.getRange(row, 12).setValue(generateUniqueCode_(sheet, eventName));
      }
    }
    if (data.entrega) sheet.getRange(row, 11).setValue(String(data.entrega).toUpperCase());
    SpreadsheetApp.flush();
    return { success:true };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function deleteOrder_(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = spSS_();
    var sheet = ss.getSheetByName("Pedidos_Tomauno");
    if (!sheet) throw new Error("No existe hoja Pedidos_Tomauno");
    ensureHeader_(sheet);
    var row = Number(data.row || data.fila || 0);
    var last = sheet.getLastRow();
    if (!row || row < 2) throw new Error("Fila inválida");
    if (row > last) throw new Error("La fila ya no existe o ya fue eliminada");
    sheet.deleteRow(row);
    SpreadsheetApp.flush();
    return { success:true, deletedRow: row, remainingRows: Math.max(sheet.getLastRow() - 1, 0) };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}


function deleteRowsGroupedDescending_(sheet, rows) {
  rows = rows.map(Number).filter(function(r){ return r >= 2 && r <= sheet.getLastRow(); });
  rows = rows.filter(function(r, i, a){ return a.indexOf(r) === i; }).sort(function(a,b){ return b-a; });
  if (!rows.length) return 0;

  var deleted = 0;
  var i = 0;
  while (i < rows.length) {
    var high = rows[i];
    var low = high;
    while (i + 1 < rows.length && rows[i + 1] === low - 1) {
      i++;
      low = rows[i];
    }
    var count = high - low + 1;
    sheet.deleteRows(low, count);
    deleted += count;
    i++;
  }
  return deleted;
}

function deleteOrdersBulk_(data) {
  var rows = Array.isArray(data.rows) ? data.rows : [];
  if (!rows.length) throw new Error("No hay pedidos seleccionados.");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = spSS_();
    var sheet = ss.getSheetByName("Pedidos_Tomauno");
    if (!sheet) throw new Error("No existe hoja Pedidos_Tomauno");
    ensureHeader_(sheet);
    var deleted = deleteRowsGroupedDescending_(sheet, rows);
    SpreadsheetApp.flush();
    return { success:true, deleted:deleted, remainingRows:Math.max(sheet.getLastRow()-1,0) };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function clearEventOrders_(data) {
  var eventName = String(data.eventName || "");
  if (!eventName) throw new Error("Falta evento");

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = spSS_();
    var sheet = ss.getSheetByName("Pedidos_Tomauno");
    if (!sheet) throw new Error("No existe hoja Pedidos_Tomauno");
    ensureHeader_(sheet);

    var last = sheet.getLastRow();
    if (last < 2) return { success:true, deleted:0 };
    var vals = sheet.getRange(2, 4, last - 1, 1).getValues();
    var rows = [];
    vals.forEach(function(r, i) {
      if (String(r[0]) === eventName) rows.push(i + 2);
    });
    var deleted = deleteRowsGroupedDescending_(sheet, rows);
    SpreadsheetApp.flush();
    return { success:true, deleted:deleted };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function generateUniqueCode_(sheet, eventName) {
  var last = sheet.getLastRow();
  var values = last >= 2 ? sheet.getRange(2, 4, last - 1, 9).getValues() : [];
  var used = {};
  values.forEach(function(r) {
    var ev = r[0], code = r[8];
    if (String(ev) === String(eventName) && code) used[String(code)] = true;
  });
  for (var i = 0; i < 1000; i++) {
    var code = String(Math.floor(1000 + Math.random() * 9000));
    if (!used[code]) return code;
  }
  throw new Error("No se pudo generar clave única");
}


function normTomauno_(v) {
  return String(v || "").toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9áéíóúñ]/g, "");
}

function normCode_(v) {
  return String(v || "").trim().toUpperCase().replace(/\s+/g, "");
}


function getDownloadFilesByCode_(code) {
  var ss = spSS_();
  var sheet = ss.getSheetByName("Pedidos_Tomauno");
  if (!sheet) throw new Error("No hay pedidos registrados");
  ensureHeader_(sheet);

  var last = sheet.getLastRow();
  if (last < 2) throw new Error("No hay pedidos registrados");

  var rows = sheet.getRange(2, 1, last - 1, Math.max(12, sheet.getLastColumn())).getValues();
  var match = null;

  rows.forEach(function(r) {
    if (match) return;
    if (normCode_(r[11]) === normCode_(code) && String(r[9]).toUpperCase() === "PAGADO") match = r;
  });

  if (!match) throw new Error("Clave inválida o pedido no pagado");

  var eventName = String(match[3] || "");
  var root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  var folders = root.getFolders();
  var folderId = "";
  var configMap = getAlbumConfigMap_();

  while (folders.hasNext()) {
    var f = folders.next();
    var info = parseAlbumFolder_(f);
    var cfg = applyAlbumConfig_(info, configMap);
    if (normTomauno_(cfg.displayName) === normTomauno_(eventName) || normTomauno_(info.displayName) === normTomauno_(eventName)) {
      folderId = info.sourceFolderId;
      break;
    }
  }

  if (!folderId) throw new Error("No encontré el álbum del pedido: " + eventName);

  var wanted = String(match[7] || "").split(",").map(function(x){ return x.trim(); }).filter(String);
  var allPhotos = getPhotos_(folderId);
  if (wanted.length === 1 && wanted[0] === "TODO EL ALBUM COMPLETO") return allPhotos;

  var wantedMap = {};
  wanted.forEach(function(n){ wantedMap[n] = true; });
  return allPhotos.filter(function(p){ return !!wantedMap[p.name]; });
}


function getDownloadFiles_(folderId, code) {
  var ss = spSS_();
  var sheet = ss.getSheetByName("Pedidos_Tomauno");
  if (!sheet) throw new Error("No hay pedidos registrados");
  ensureHeader_(sheet);

  var info = getEventInfoByEffectiveFolderId_(folderId);
  var eventName = "";
  if (info) {
    eventName = info.displayName;
    folderId = info.sourceFolderId;
  } else {
    var folder = DriveApp.getFolderById(folderId);
    eventName = folder.getName().split("_")[0] || folder.getName();
  }

  var last = sheet.getLastRow();
  if (last < 2) throw new Error("No hay pedidos registrados");
  var rows = sheet.getRange(2, 1, last - 1, 12).getValues();
  var match = null;
  rows.forEach(function(r) {
    if (match) return;
    if (normTomauno_(r[3]) === normTomauno_(eventName) && normCode_(r[11]) === normCode_(code) && String(r[9]).toUpperCase() === "PAGADO") match = r;
  });
  if (!match) throw new Error("Clave inválida o pedido no pagado");
  var wanted = String(match[7] || "").split(",").map(function(x){ return x.trim(); }).filter(String);
  var allPhotos = getPhotos_(folderId);
  if (wanted.length === 1 && wanted[0] === "TODO EL ALBUM COMPLETO") return allPhotos;
  var wantedMap = {};
  wanted.forEach(function(n){ wantedMap[n] = true; });
  return allPhotos.filter(function(p){ return !!wantedMap[p.name]; });
}


/* =========================================================
   MERCADO PAGO - ETAPA 1
   Configurar en Apps Script > Configuración del proyecto > Propiedades de la secuencia de comandos:
   MP_ACCESS_TOKEN = token de producción o prueba
   PUBLIC_SITE_URL = URL HTTPS pública del visor (sin parámetros)
   MP_WEBHOOK_URL = opcional en esta etapa; se usará en la etapa Webhook
   ========================================================= */

function mpConfig_() {
  var p = PropertiesService.getScriptProperties();
  return {
    accessToken: String(p.getProperty("MP_ACCESS_TOKEN") || "").trim(),
    publicSiteUrl: String(p.getProperty("PUBLIC_SITE_URL") || "").trim().replace(/[?&]+$/, ""),
    webhookUrl: String(p.getProperty("MP_WEBHOOK_URL") || "").trim()
  };
}

function normalizeMpAlbumPaymentMode_(v) {
  var s=String(v||'').toUpperCase().trim();
  return s.replace(/\s+/g,' ');
}
function isMpAlbumPaymentMode_(v) {
  var s=normalizeMpAlbumPaymentMode_(v);
  return ['TOMAUNO','MERCADOPAGO','MERCADO PAGO','MP TOMAUNO','MERCADO PAGO TOMAUNO'].indexOf(s)>=0;
}

function createMpPreference_(data) {
  var guardRow = Number(data.row || 0);
  if (guardRow) {
    var guardSs = spSS_();
    var guardSh = guardSs.getSheetByName("Pedidos_Tomauno");
    if (guardSh && guardRow >= 2 && guardRow <= guardSh.getLastRow()) {
      /* La orden y la solicitud deben apuntar al mismo álbum. */
      var guardOrderBridgeId = String(guardSh.getRange(guardRow, 21).getValue() || "").trim();
      var guardRequestBridgeId = String(data.bridgeId || "").trim();
      if (guardOrderBridgeId && guardRequestBridgeId && guardOrderBridgeId !== guardRequestBridgeId) {
        throw new Error("El pedido no coincide con el álbum actual.");
      }
      var guardBridgeId = guardOrderBridgeId || guardRequestBridgeId;
      var guardMap = getAlbumConfigMap_();
      var guardCfg = guardBridgeId ? (guardMap[guardBridgeId] || null) : null;
      /* Sólo pedidos legacy sin BridgeID usan el nombre como respaldo. */
      if (!guardCfg && !guardBridgeId) {
        var guardEvent = String(guardSh.getRange(guardRow, 4).getValue() || "").trim();
        guardCfg = getAlbumConfigByEventName_(guardEvent);
      }
      if (!guardCfg) throw new Error("No encontramos la configuración exacta de este álbum.");
      if (!isMpAlbumPaymentMode_(guardCfg.pagoModo || "TOMAUNO")) {
        throw new Error("Mercado Pago automático no está habilitado para este álbum.");
      }
    }
  }

  var cfg = mpConfig_();
  if (!cfg.accessToken) throw new Error("Falta configurar MP_ACCESS_TOKEN en Propiedades de la secuencia de comandos.");
  if (!cfg.publicSiteUrl || !/^https:\/\//i.test(cfg.publicSiteUrl)) throw new Error("Falta configurar PUBLIC_SITE_URL con una URL HTTPS pública.");

  var row = Number(data.row || 0);
  var ss = spSS_();
  var sheet = ss.getSheetByName("Pedidos_Tomauno");
  if (!sheet) throw new Error("No existe hoja Pedidos_Tomauno");
  ensureHeader_(sheet);
  if (!row || row < 2 || row > sheet.getLastRow()) throw new Error("Pedido inválido.");

  var r = sheet.getRange(row, 1, 1, 20).getValues()[0];
  var total = Number(r[6] || 0);
  var photoIds = String(r[12] || "").split(",").map(function(x){return x.trim();}).filter(String);
  var tipo = String(r[4] || "");
  var evento = String(r[3] || "");
  if (!(total > 0)) throw new Error("Este pedido no tiene un monto cobrable.");

  // V102 BELLYNEA:
  // Mercado Pago puede cobrar también pedidos de servicios, packs o impresiones
  // aunque todavía no tengan fotografías asociadas. La existencia de FotoIDs
  // determina únicamente si habrá archivos para entregar automáticamente.
  // Los pedidos de selección/edición/fotolibro continúan siendo manuales porque
  // son indicaciones de trabajo y no una compra directa.

  var ext = "TOMAUNO-" + row;
  var base = cfg.publicSiteUrl;
  var sep = base.indexOf("?") > -1 ? "&" : "?";
  var payload = {
    items: [{
      id: ext,
      title: "Tomauno - " + (evento || "Fotografías"),
      description: tipo || "Descargas digitales",
      quantity: 1,
      currency_id: "ARS",
      unit_price: total
    }],
    external_reference: ext,
    back_urls: {
      success: base + sep + "mp=success&order=" + row,
      pending: base + sep + "mp=pending&order=" + row,
      failure: base + sep + "mp=failure&order=" + row
    },
    auto_return: "approved",
    metadata: {
      tomauno_order_row: row,
      event_name: evento,
      order_type: tipo
    }
  };
  if (cfg.webhookUrl && /^https:\/\//i.test(cfg.webhookUrl)) payload.notification_url = cfg.webhookUrl;

  var resp = UrlFetchApp.fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    headers: { Authorization: "Bearer " + cfg.accessToken },
    muteHttpExceptions: true
  });
  var code = resp.getResponseCode();
  var body = {};
  try { body = JSON.parse(resp.getContentText() || "{}"); } catch(e) {}
  if (code < 200 || code >= 300 || !body.id || !body.init_point) {
    throw new Error("Mercado Pago rechazó la creación del pago: " + (body.message || body.error || ("HTTP " + code)));
  }
  sheet.getRange(row, 14).setValue(body.id);
  sheet.getRange(row, 20).setValue("MERCADOPAGO");
  SpreadsheetApp.flush();
  return { success:true, row:row, preferenceId:body.id, initPoint:body.init_point };
}

function verifyMpPayment_(data) {
  var cfg = mpConfig_();
  if (!cfg.accessToken) throw new Error("Mercado Pago no está configurado.");
  var row = Number(data.row || 0);
  var paymentId = String(data.paymentId || "").trim();
  if (!row || !paymentId) throw new Error("Faltan datos para validar el pago.");

  var ss = spSS_();
  var sheet = ss.getSheetByName("Pedidos_Tomauno");
  if (!sheet) throw new Error("No existe hoja Pedidos_Tomauno");
  ensureHeader_(sheet);
  if (row < 2 || row > sheet.getLastRow()) throw new Error("Pedido inválido.");

  var resp = UrlFetchApp.fetch("https://api.mercadopago.com/v1/payments/" + encodeURIComponent(paymentId), {
    method: "get",
    headers: { Authorization: "Bearer " + cfg.accessToken },
    muteHttpExceptions: true
  });
  var code = resp.getResponseCode();
  var pay = {};
  try { pay = JSON.parse(resp.getContentText() || "{}"); } catch(e) {}
  if (code < 200 || code >= 300 || !pay.id) throw new Error("No pudimos consultar el pago en Mercado Pago.");

  var r = sheet.getRange(row, 1, 1, 20).getValues()[0];
  var expected = Number(r[6] || 0);
  var expectedRef = "TOMAUNO-" + row;
  var paidAmount = Number(pay.transaction_amount || 0);
  var status = String(pay.status || "").toLowerCase();
  var currency = String(pay.currency_id || "");
  var ext = String(pay.external_reference || "");

  // No se libera nada salvo coincidencia completa.
  var exactAmount = Math.abs(paidAmount - expected) < 0.01;
  var approved = status === "approved" && exactAmount && currency === "ARS" && ext === expectedRef;

  sheet.getRange(row, 15).setValue(String(pay.id || ""));
  sheet.getRange(row, 16).setValue(String(pay.status || ""));
  sheet.getRange(row, 17).setValue(paidAmount || "");
  sheet.getRange(row, 18).setValue(pay.date_approved ? new Date(pay.date_approved) : "");
  sheet.getRange(row, 19).setValue(String(pay.payment_method_id || pay.payment_type_id || ""));
  sheet.getRange(row, 20).setValue("MERCADOPAGO");

  if (!approved) {
    SpreadsheetApp.flush();
    var why = status !== "approved" ? ("Estado del pago: " + (status || "desconocido"))
      : (!exactAmount ? ("El monto recibido (" + paidAmount + ") no coincide con el pedido (" + expected + ").")
      : (currency !== "ARS" ? "La moneda del pago no coincide con ARS."
      : "La referencia del pago no coincide con este pedido."));
    return { success:true, approved:false, row:row, total:expected, paymentId:String(pay.id||""), status:status, msg:why };
  }

  sheet.getRange(row, 10).setValue("PAGADO");

  // V102: la clave de descarga solo tiene sentido cuando el pedido contiene
  // fotografías. Un servicio puro queda PAGADO pero no genera una descarga vacía.
  var ids = String(r[12] || "").split(",").map(function(x){return x.trim();}).filter(String);
  /* Quien pide impresión recibe también la digital de esas fotos (se habilitan las descargas).
     Solo los pedidos de selección/fotolibro/edición son un servicio y no liberan archivos. */
  if (/selecci[oó]n|fotolibro|edici[oó]n/i.test(String(r[4] || ""))) ids = [];
  var currentCode = sheet.getRange(row, 12).getValue();
  if (ids.length && !currentCode) sheet.getRange(row, 12).setValue(generateUniqueCode_(sheet, r[3]));
  SpreadsheetApp.flush();

  var names = String(r[7] || "").split(/\s*,\s*/).filter(String);
  var files = ids.map(function(id, i) {
    var name = names[i] || "";
    if (!name || names.length !== ids.length) {
      try { name = DriveApp.getFileById(id).getName(); } catch(e) { name = "Fotografía " + (i + 1); }
    }
    return {
      id:id,
      name:name,
      viewUrl:"https://drive.google.com/file/d/" + id + "/view",
      downloadUrl:"https://drive.google.com/uc?export=download&id=" + id
    };
  });

  return {
    success:true, approved:true, row:row, total:expected, paymentId:String(pay.id||""),
    status:status, files:files,
    customer:String(r[1] || ""),
    eventName:String(r[3] || ""),
    orderType:String(r[4] || ""),
    paymentMethod:String(pay.payment_method_id || pay.payment_type_id || ""),
    approvedAt:String(pay.date_approved || "")
  };
}

var SP_SERVER_VERSION_=289;
function json_(obj) {
  try{if(obj&&typeof obj==='object'&&!Array.isArray(obj))obj.serverVersion=SP_SERVER_VERSION_;}catch(e){}
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}


/* ============================================================
   TOMAUNO V201 - PANEL SIMPLE DEL FOTOGRAFO
   La clave del padre se hereda a todos sus álbumes hijos.
   Si el álbum no tiene padre, se usa ClaveReportes del propio álbum.
   ============================================================ */
function normPhotographerKeyV201_(v) {
  return String(v || "").trim().toUpperCase().replace(/\s+/g, "");
}

function getPhotographerAccessV201_(key) {
  key = normPhotographerKeyV201_(key);
  if (!key) return null;

  var ss = spSS_();
  var metaSh = ensureAlbumGroupsMetaSheetV91_();
  var groupMeta = {};
  if (metaSh.getLastRow() >= 2) {
    var rows = metaSh.getRange(2,1,metaSh.getLastRow()-1,10).getValues();
    rows.forEach(function(r){
      var name = String(r[0] || "").trim();
      if (name) groupMeta[name] = { photographer:String(r[3]||"").trim(), key:String(r[9]||"").trim() };
    });
  }
  var cfgMap = getAlbumConfigMap_();
  var membership = getAlbumGroupsMembershipMapV91_();
  var found = null;

  Object.keys(groupMeta).some(function(groupName){
    var gm = groupMeta[groupName] || {};
    if (normPhotographerKeyV201_(gm.key) !== key) return false;
    var photographerName = String(gm.photographer || "").trim();
    // Si el padre tiene la clave pero quedó sin nombre (o con el texto genérico),
    // buscar el nombre real en cualquiera de sus álbumes hijos.
    if (!photographerName || /^(fotografo|fotógrafo)$/i.test(photographerName)) {
      Object.keys(cfgMap).some(function(id){
        var c = cfgMap[id] || {};
        var membershipForId = membership[id] || null;
        if (!membershipForId || String(membershipForId.group || "").trim() !== String(groupName || "").trim()) return false;
        var childName = String(c.fotografo || "").trim();
        if (childName) { photographerName = childName; return true; }
        return false;
      });
    }
    found = { key:key, photographer:photographerName, group:groupName };
    return true;
  });

  if (!found) {
    Object.keys(cfgMap).some(function(id){
      var c = cfgMap[id] || {};
      if (normPhotographerKeyV201_(c.claveReportes) !== key) return false;
      var gm = membership[id] && groupMeta[String(membership[id].group||"")] || null;
      if (gm && gm.key) return false; // A parent key takes precedence over the child's fallback key.
      found = { key:key, photographer:String(c.fotografo||"").trim(), group:"" };
      return true;
    });
  }
  /* V208: nunca devolver el texto genérico si existe un nombre real en la configuración. */
  if (found && (!String(found.photographer||"").trim() || /^(fotografo|fotógrafo)$/i.test(String(found.photographer||"")))) {
    var realName="";
    Object.keys(cfgMap).some(function(id){
      var c=cfgMap[id]||{},n=String(c.fotografo||"").trim();
      if(!n||/^(fotografo|fotógrafo)$/i.test(n))return false;
      var gm=membership[id]&&groupMeta[String(membership[id].group||"")]||null;
      if(normPhotographerKeyV201_(c.claveReportes)===key || (gm&&normPhotographerKeyV201_(gm.key)===key)){realName=n;return true}
      return false;
    });
    if(realName)found.photographer=realName;
    if(!realName){
      try{
        var ps=spSS_().getSheetByName("Pedidos_Tomauno");
        if(ps&&ps.getLastRow()>=2){var pv=ps.getRange(2,1,ps.getLastRow()-1,23).getValues();for(var qi=pv.length-1;qi>=0;qi--){var q=pv[qi]||[],qk=String(q[20]||"").trim(),qn=String(q[21]||"").trim();if(qn&&!/^(fotografo|fotógrafo)$/i.test(qn)){var qc=cfgMap[qk]||null,qg=membership[qk]?String(membership[qk].group||""):"",qgm=qg?groupMeta[qg]||null:null;if(normPhotographerKeyV201_(qk)===key || (qgm&&normPhotographerKeyV201_(qgm.key)===key)){realName=qn;break}}}}
      }catch(_nameErr){}
    }
    if(realName)found.photographer=realName;
  }
  return found ? {success:true, kind:"photographer", access:found} : null;
}

function getPhotographerOrderRowsV201_() {
  var sheet = spSS_().getSheetByName("Pedidos_Tomauno");
  if (!sheet) return [];
  ensureHeader_(sheet);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(2,1,last-1,Math.max(23,sheet.getLastColumn())).getValues();
  // Most recent first: physical sheet order is chronological in this app.
  values.reverse();
  return values.map(function(r, idx){
    return {sheetRow:last-idx, r:r};
  });
}

function getPhotographerPanelV201_(key, albumFilter) {
  key = normPhotographerKeyV201_(key);
  if (!key) throw new Error("Falta la clave del fotógrafo.");
  var access = getPhotographerAccessV201_(key);
  if (!access) throw new Error("Clave de fotógrafo no encontrada.");

  var metaSh = ensureAlbumGroupsMetaSheetV91_();
  var groupMeta = {};
  if (metaSh.getLastRow() >= 2) {
    metaSh.getRange(2,1,metaSh.getLastRow()-1,10).getValues().forEach(function(r){
      var n=String(r[0]||"").trim(); if(n) groupMeta[n]={photographer:String(r[3]||"").trim(),key:String(r[9]||"").trim()};
    });
  }
  var cfgMap = getAlbumConfigMap_();
  var membership = getAlbumGroupsMembershipMapV91_();

  function orderAlbumInfo(r) {
    var bridge = String(r[20] || "").trim();
    var cfg = bridge ? (cfgMap[bridge] || null) : null;
    var group = membership[bridge] ? String(membership[bridge].group||"").trim() : "";
    var gm = group ? (groupMeta[group] || null) : null;
    return {bridgeId:bridge, cfg:cfg, group:group, gm:gm};
  }

  // Build a single album/name map from currently known albums. This avoids scanning Drive per order.
  var eventMap = {};
  try {
    var evs = getEvents_(true).events || [];
    evs.forEach(function(a){ eventMap[normTomauno_(a.displayName)] = a; });
  } catch(e) {}

  function resolveOrder(o) {
    var r=o.r;
    var info=orderAlbumInfo(r);
    var album=info.cfg ? {
      bridgeId:info.bridgeId,
      name:String(info.cfg.title||"").trim(),
      photographer:String(info.cfg.fotografo||"").trim(),
      group:info.group,
      key:String(info.cfg.claveReportes||"").trim()
    } : null;
    var evKey=normTomauno_(r[3]);
    var ev=eventMap[evKey] || null;
    if (!album && ev) album={bridgeId:String(ev.bridgeId||""),name:String(ev.displayName||r[3]||"").trim(),photographer:String(ev.fotografo||"").trim(),group:String(ev.group||"").trim(),key:String(ev.claveReportes||"").trim()};
    if (!album) album={bridgeId:String(r[20]||""),name:String(r[3]||"").trim(),photographer:String(r[21]||"").trim(),group:info.group,key:String(info.cfg&&info.cfg.claveReportes||"").trim()};

    var parentKey = album.group && groupMeta[album.group] ? String(groupMeta[album.group].key||"").trim() : "";
    var effectiveKey = parentKey || album.key || "";
    if (normPhotographerKeyV201_(effectiveKey) !== key) return null;
    if (access.photographer && !album.photographer) album.photographer=access.photographer;
    return {order:o, album:album, parentKey:parentKey};
  }

  var all=[];
  getPhotographerOrderRowsV201_().forEach(function(o){
    var x=resolveOrder(o); if(!x)return;
    if(albumFilter && normTomauno_(albumFilter)!==normTomauno_(x.album.name))return;
    var r=o.r;
    var paid=String(r[9]||"PENDIENTE").toUpperCase()==="PAGADO";
    var ids=String(r[12]||"").split(/\s*,\s*/).map(function(x){return String(x||"").trim()}).filter(Boolean);
    var names=String(r[7]||"").split(/\s*,\s*/).map(function(x){return String(x||"").trim()}).filter(Boolean);
    var links=ids.map(function(id,i){return {name:names[i]||("Foto "+(i+1)),url:"https://drive.google.com/uc?export=download&id="+encodeURIComponent(id),id:id};});
    all.push({
      row:o.sheetRow,fecha:r[0],cliente:String(r[1]||"").trim(),whatsapp:String(r[2]||"").trim(),evento:String(r[3]||"").trim(),
      album:x.album.name||String(r[3]||"").trim(),group:x.album.group||"",tipo:String(r[4]||"").trim(),cantidad:Number(r[5]||0)||ids.length,total:Number(r[6]||0)||0,
      fotos:String(r[7]||"").trim(),observaciones:String(r[8]||"").trim(),pago:String(r[9]||"PENDIENTE").trim(),entrega:String(r[10]||"PENDIENTE").trim(),clave:String(r[11]||"").trim(),canalPago:String(r[19]||"MANUAL").trim(),links:links,photoCount:ids.length
    });
  });

  var albumsMap={};
  var grand={orders:0,photos:0,total:0,pending:0};
  all.forEach(function(o){
    var k=o.album||o.evento||"Sin álbum";
    if(!albumsMap[k])albumsMap[k]={name:k,orders:0,photos:0,total:0,pending:0};
    albumsMap[k].orders++;
    if(String(o.pago||"").toUpperCase()==="PAGADO"){
      albumsMap[k].photos+=o.photoCount||o.cantidad||0;
      albumsMap[k].total+=Number(o.total||0)||0;
      grand.photos+=o.photoCount||o.cantidad||0;
      grand.total+=Number(o.total||0)||0;
    } else albumsMap[k].pending++;
    grand.orders++;
    if(String(o.pago||"").toUpperCase()!=="PAGADO")grand.pending++;
  });

  var resolvedPhotographer=String(access.photographer||"").trim();
  if(!resolvedPhotographer || /^(fotografo|fotógrafo)$/i.test(resolvedPhotographer)){
    for(var pi=0;pi<all.length;pi++){
      var pn=String(all[pi].album&&all[pi].album.photographer||"").trim();
      if(pn){resolvedPhotographer=pn;break;}
    }
  }
  return {success:true,kind:"photographer",photographer:resolvedPhotographer||"Fotógrafo",orders:all,albums:Object.keys(albumsMap).map(function(k){return albumsMap[k]}).sort(function(a,b){return a.name.localeCompare(b.name)}),stats:grand};
}

function photographerOrderBelongsToKeyV201_(key,row) {
  key=normPhotographerKeyV201_(key); row=Number(row||0);
  var access=getPhotographerAccessV201_(key); if(!access)throw new Error("Clave de fotógrafo no encontrada.");
  var sh=spSS_().getSheetByName("Pedidos_Tomauno"); if(!sh)throw new Error("No existe Pedidos_Tomauno.");
  if(row<2||row>sh.getLastRow())throw new Error("Pedido inválido.");
  var r=sh.getRange(row,1,1,Math.max(23,sh.getLastColumn())).getValues()[0];

  var metaSh=ensureAlbumGroupsMetaSheetV91_(),gm={};
  if(metaSh.getLastRow()>=2)metaSh.getRange(2,1,metaSh.getLastRow()-1,10).getValues().forEach(function(x){
    var n=String(x[0]||"").trim(); if(n)gm[n]={key:String(x[9]||"").trim(),photographer:String(x[3]||"").trim()};
  });
  var cfgMap=getAlbumConfigMap_();
  var membership=getAlbumGroupsMembershipMapV91_();
  var bridge=String(r[20]||"").trim();
  var cfg=bridge?(cfgMap[bridge]||null):null;
  var group=bridge&&membership[bridge]?String(membership[bridge].group||"").trim():"";

  // Los pedidos históricos pueden no tener BridgeID: resolver por el nombre del álbum.
  if(!cfg || !group){
    try{
      var evs=getEvents_(true).events||[];
      var target=normTomauno_(r[3]);
      for(var i=0;i<evs.length;i++){
        if(normTomauno_(evs[i].displayName)===target){
          bridge=String(evs[i].bridgeId||bridge||"");
          cfg=cfgMap[bridge]||cfg;
          group=String(evs[i].group||group||"").trim();
          break;
        }
      }
    }catch(e){}
  }

  var parentKey=group&&gm[group]?gm[group].key:"";
  var ownKey=cfg?cfg.claveReportes:"";
  var effective=parentKey||ownKey;
  if(normPhotographerKeyV201_(effective)!==key)throw new Error("Ese pedido no pertenece a este fotógrafo.");
  return {sheet:sh,row:r,group:group,cfg:cfg,bridgeId:bridge};
}

function photographerOrderLinksV201_(r) {
  var ids=String(r[12]||"").split(/\s*,\s*/).map(function(x){return String(x||"").trim()}).filter(Boolean);
  var names=String(r[7]||"").split(/\s*,\s*/).map(function(x){return String(x||"").trim()}).filter(Boolean);
  return ids.map(function(id,i){return {name:names[i]||("Foto "+(i+1)),url:"https://drive.google.com/uc?export=download&id="+encodeURIComponent(id),id:id};});
}

function photographerMarkPaidV201_(data) {
  var key=normPhotographerKeyV201_(data && data.key);
  var row=Number(data && data.row || 0);
  if(!key||!row)throw new Error("Faltan datos para confirmar el pago.");
  var x=photographerOrderBelongsToKeyV201_(key,row),sh=x.sheet,r=x.row;
  if(String(r[19]||"").toUpperCase()==="MERCADOPAGO" && x.cfg && String(x.cfg.pagoModo||"TOMAUNO").toUpperCase()==="TOMAUNO")
    throw new Error("Este pedido usa Mercado Pago Tomauno y se confirma automáticamente desde Mercado Pago.");
  var already=String(r[9]||"").toUpperCase()==="PAGADO";
  if(!already){
    sh.getRange(row,10).setValue("PAGADO");
    sh.getRange(row,16).setValue("MANUAL_FOTOGRAFO");
    sh.getRange(row,19).setValue("MANUAL");
    var currentCode=String(r[11]||"").trim();
    var eventName=String(r[3]||"").trim();
    if(!currentCode)sh.getRange(row,12).setValue(generateUniqueCode_(sh,eventName));
    SpreadsheetApp.flush();
    r=sh.getRange(row,1,1,Math.max(23,sh.getLastColumn())).getValues()[0];
  }
  var links=photographerOrderLinksV201_(r);
  return {success:true,row:row,alreadyPaid:already,clave:String(r[11]||"").trim(),links:links,msg:already?"El pedido ya estaba marcado como pagado.":"Pago confirmado. Links habilitados."};
}

/* V179 - Galerías especiales/colectivas. Separadas de álbumes comerciales y Estudiantina. */
function ensureSpecialGallerySheetsV179_(){if(SP_MEMO_&&SP_ENS_.sheets179)return SP_ENS_.sheets179;var _r=ensureSpecialGallerySheetsV179__raw();if(SP_MEMO_)SP_ENS_.sheets179=_r;return _r;}
function ensureSpecialGallerySheetsV179__raw(){
  var ss=spSS_(),g=ss.getSheetByName("GaleriasEspeciales_Tomauno"),p=ss.getSheetByName("GaleriasEspecialesFotos_Tomauno"),u=ss.getSheetByName("GaleriasEspecialesFotografos_Tomauno");
  var gh=["ID","Fecha","Nombre","Descripcion","FolderId","UploadKey","StorageLimitGB","Publica","Password","Videos","Reacciones","Concurso","OcultarAutor","Visible","CoverFileId","CoverUrl","CreatedBy","Eliminada","VoteStart","VoteEnd","ShowVotes","ResultsRevealed","Award1PhotoId","Award2PhotoId","Award3PhotoId"];
  var ph=["ID","GalleryID","Fecha","PhotographerID","PhotographerName","Instagram","Whatsapp","FileId","FileName","MimeType","SizeBytes","ImageUrl","Estado"];
  var uh=["ID","GalleryID","Fecha","Nombre","Instagram","Whatsapp","LogoFileId","Activo"];
  var v=ss.getSheetByName("GaleriasEspecialesVotos_Tomauno");
  var vh=["ID","GalleryID","PhotoID","VoterToken","Fingerprint","Fecha"];
  if(!g){g=ss.insertSheet("GaleriasEspeciales_Tomauno");g.getRange(1,1,1,gh.length).setValues([gh]);g.setFrozenRows(1)}
  if(!p){p=ss.insertSheet("GaleriasEspecialesFotos_Tomauno");p.getRange(1,1,1,ph.length).setValues([ph]);p.setFrozenRows(1)}
  if(!u){u=ss.insertSheet("GaleriasEspecialesFotografos_Tomauno");u.getRange(1,1,1,uh.length).setValues([uh]);u.setFrozenRows(1)}
  if(!v){v=ss.insertSheet("GaleriasEspecialesVotos_Tomauno");v.getRange(1,1,1,vh.length).setValues([vh]);v.setFrozenRows(1)}
  if(g.getLastColumn()<gh.length)g.getRange(1,1,1,gh.length).setValues([gh]);
  return {g:g,p:p,u:u,v:v};
}
function specialRootFolderV179_(){
  var root=DriveApp.getFolderById(ROOT_FOLDER_ID),it=root.getFoldersByName("GALERIAS_ESPECIALES"),f=it.hasNext()?it.next():root.createFolder("GALERIAS_ESPECIALES");return f;
}
/* V258 · una sola lectura por hoja dentro de un mismo pedido de lectura (SP_MEMO_ solo está activo en pedidos que NO escriben) */
var SP_MEMO_=null,SP_SS_=null,SP_ENS_={};
function spSS_(){return SP_SS_||(SP_SS_=SpreadsheetApp.openById(SS_ID));}
function specialRowsV179_(sh){
  var m=SP_MEMO_,k=null,n=sh.getLastRow();
  if(m){try{k=sh.getName()+'|'+n+'|'+sh.getLastColumn();}catch(e0){k=null;}if(k&&m[k])return m[k];}
  var v=n>1?sh.getRange(2,1,n-1,sh.getLastColumn()).getValues():[];
  if(m&&k)m[k]=v;return v;
}
/* SELLO DE CAMBIOS: cada escritura lo renueva; la web lo consulta (casi gratis) y solo si cambió pide datos pesados. Los cachés llevan el sello en su clave, así nunca quedan viejos. */
function spStampGet_(){try{var c=CacheService.getScriptCache(),v=c.get('spstamp');if(!v){v=String(Date.now());c.put('spstamp',v,21600);}return v;}catch(e){return String(Date.now());}}
function spStampBump_(){try{CacheService.getScriptCache().put('spstamp',String(Date.now())+'.'+Math.floor(Math.random()*100000),21600);}catch(e){}}
function spVRDV258_(s,id){
  var c=CacheService.getScriptCache(),k='spvrd_'+id+'_'+spStampGet_(),h=null;
  try{h=cacheGetBigV238_(c,k);}catch(e0){}
  if(h)return h;
  var sid=String(id),f=function(sh){return specialRowsV179_(sh).filter(function(x){return String(x[1])===sid;});};
  var o={v:f(s.v),r:f(s.r),d:f(s.d)};
  try{cachePutBigV238_(c,k,o,300);}catch(e1){}
  return o;
}
function spProUsrV258_(S,id){
  var c=CacheService.getScriptCache(),k='sppu_'+id+'_'+spStampGet_(),h=null;
  try{h=cacheGetBigV238_(c,k);}catch(e0){}
  if(h)return h;
  var o={pr:{},ur:{}};
  specialRowsV179_(S.p).forEach(function(x){if(String(x[1])===String(id))o.pr[String(x[0])]={wa:String(x[6]||''),pid:String(x[3]||'')}});
  specialRowsV179_(S.u).forEach(function(u){if(String(u[1])===String(id))o.ur[String(u[0])]=u});
  try{cachePutBigV238_(c,k,o,300);}catch(e1){}
  return o;
}
/* V258 · TANDAS LISTAS: la lista ordenada se guarda en bloques de 300 fotos ligados al sello. Cada pedido lee solo los bloques que necesita y le suma los datos del visitante. */
var SP_BASE_=null,SP_TILE_=300;
function spTkV258_(id,ap,st,k){return 'spt_'+id+'_'+ap+'_'+st+'_'+k;}
function spTilesPutV258_(id,ap,st,r){
  var c=CacheService.getScriptCache(),n=r.photos.length,T=Math.ceil(n/SP_TILE_);
  for(var k=0;k<T;k++)cachePutBigV238_(c,spTkV258_(id,ap,st,k),r.photos.slice(k*SP_TILE_,(k+1)*SP_TILE_),21600);
  cachePutBigV238_(c,spTkV258_(id,ap,st,'m'),{total:n,defaultSort:r.defaultSort,maxFileMB:r.maxFileMB},21600);
}
function spTilesGetV258_(id,ap,st,off,lim){
  var c=CacheService.getScriptCache(),meta=cacheGetBigV238_(c,spTkV258_(id,ap,st,'m'));if(!meta)return null;
  var a=Math.floor(off/SP_TILE_),b=Math.floor((Math.min(off+lim,meta.total)-1)/SP_TILE_),ph=[];
  for(var k=a;k<=b;k++){var t=cacheGetBigV238_(c,spTkV258_(id,ap,st,k));if(!t)return null;ph=ph.concat(t);}
  var s=off-a*SP_TILE_;ph=ph.slice(s,s+lim);
  return {success:true,photos:ph,maxFileMB:meta.maxFileMB,warning:'',indexing:false,indexed:0,total:meta.total,defaultSort:meta.defaultSort,offset:off,nextOffset:off+ph.length,hasMore:off+ph.length<meta.total};
}
function spPhotosRouteV258_(q){
  var id=String(q.id||''),pin=String(q.pin||''),pw=String(q.password||''),lim=Number(q.limit||0),off=Math.max(0,Number(q.offset||0)),admin=pin==='3233',hit=null;
  try{hit=specialGalleryAnyRowV189_(id);}catch(e0){}
  var priv=hit&&String(hit.r[7]||'').toUpperCase()!=='SI';
  if(hit&&!admin&&priv&&String(hit.r[41]||'').toUpperCase()==='SI'&&String(hit.r[40]||'').toUpperCase()==='SI'&&!spPassOkV243_(hit,pw))return spPrivOwnPhotosV263_(hit,q);
  var simple=hit&&lim>0&&!SP_FORCE_REFRESH_&&(admin||!pw||pw===String(hit.r[8]||''))&&(admin||!priv||spPassOkV243_(hit,pw));
  var vt=q.voterToken||'',fp=q.fingerprint||'',rt=q.reactionToken||'';
  if(!simple){var r0=getSpecialGalleryPhotosV239_(id,pw,pin,vt,fp,rt);return spPageV253_(r0,q);}
  lim=Math.min(600,Math.max(1,lim));
  var st=spStampGet_(),ap=admin?'A':'P',pg=null,_T0=Date.now(),_mode='tiles';
  try{pg=spTilesGetV258_(id,ap,st,off,lim);}catch(e1){}
  var _T1=Date.now();
  if(!pg){_mode='armado';
    var f=getSpecialGalleryPhotosV191_(id,pw,pin);
    if(f.indexing)return spPageV253_(f,q);
    spSortV258_(f,{id:id});
    if(!f.warning){try{spTilesPutV258_(id,ap,st,f);}catch(e2){}}
    var total=f.photos.length;pg={success:true,photos:f.photos.slice(off,off+lim),maxFileMB:f.maxFileMB,warning:f.warning||'',indexing:false,indexed:0,total:total,defaultSort:f.defaultSort,offset:off};
    pg.nextOffset=off+pg.photos.length;pg.hasMore=pg.nextOffset<total;
  }
  SP_BASE_=pg;
  try{var _rr=getSpecialGalleryPhotosV239_(id,pw,pin,vt,fp,rt);try{_rr._t={m:_mode,tiles:_T1-_T0,total:Date.now()-_T0};}catch(e3){}return _rr;}finally{SP_BASE_=null;}
}
function spAlertsCachedV258_(){
  var c=CacheService.getScriptCache(),k='spal_'+spStampGet_(),h=null;
  try{h=cacheGetBigV238_(c,k);}catch(e0){}
  if(h)return h;
  var r=specialAlertsV240_();try{cachePutBigV238_(c,k,r,600);}catch(e1){}
  return r;
}
function specialGalleryRowV179_(id){var sh=ensureSpecialGallerySheetsV179_().g,v=specialRowsV179_(sh);for(var i=0;i<v.length;i++)if(String(v[i][0])===String(id)&&String(v[i][17]||"").toUpperCase()!=="SI")return {row:i+2,r:v[i]};return null}
function specialImageUrlV179_(fileId){return fileId?"https://drive.google.com/thumbnail?id="+encodeURIComponent(fileId)+"&sz=w1800":""}
function specialGalleryObjV179_(r,admin){
  var id=String(r[0]||""),sh=ensureSpecialGallerySheetsV179_().p,rows=specialRowsV179_(sh),count=0,bytes=0;
  rows.forEach(function(x){if(String(x[1])===id&&String(x[12]||"PUBLICADA")==="PUBLICADA"){count++;bytes+=Number(x[10]||0)}});
  var limit=Number(r[6]||1),cover=String(r[14]||"");var contest=String(r[11]||"").toUpperCase()==="SI";return {id:id,date:r[1]||"",name:String(r[2]||""),description:String(r[3]||""),folderId:String(r[4]||""),uploadKey:admin?String(r[5]||""):"",storageLimitGB:limit,isPublic:String(r[7]||"").toUpperCase()==="SI",passwordRequired:String(r[7]||"").toUpperCase()!=="SI",allowVideos:String(r[9]||"").toUpperCase()==="SI",reactions:String(r[10]||"").toUpperCase()==="SI",contest:contest,hideAuthor:String(r[12]||"").toUpperCase()==="SI",visible:String(r[13]||"").toUpperCase()!=="NO",coverFileId:cover,coverUrl:String(r[15]||specialImageUrlV179_(cover)),photoCount:count,storageBytes:bytes,storageText:(bytes/1073741824).toFixed(2)+" / "+limit.toFixed(0)+" GB",createdBy:String(r[16]||""),voteStart:r[18]||"",voteEnd:r[19]||"",showVotes:String(r[20]||"").toUpperCase()==="SI",resultsRevealed:String(r[21]||"").toUpperCase()==="SI",award1PhotoId:String(r[22]||""),award2PhotoId:String(r[23]||""),award3PhotoId:String(r[24]||"")};
}
function specialVoteAccessTokenV180_(galleryId,password){return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(galleryId)+"|"+String(password)+"|"+SS_ID));}
function specialVoteStateV180_(r){if(String(r[21]||"").toUpperCase()==="SI")return "CERRADA";var now=new Date().getTime(),a=r[18]?new Date(r[18]).getTime():0,b=r[19]?new Date(r[19]).getTime():0;if(a&&now<a)return "PENDIENTE";if(b&&now>=b)return "CERRADA";return "ABIERTA"}
function createSpecialGalleryV179_(d){var name=String(d.name||"").trim(),key=String(d.uploadKey||"").trim(),limit=Number(d.storageLimitGB||0);if(name.length<2)throw new Error("Falta el nombre.");if(key.length<3)throw new Error("La clave de carga es demasiado corta.");if(!(limit>0))throw new Error("Límite de almacenamiento inválido.");var sheets=ensureSpecialGallerySheetsV179_(),id=Utilities.getUuid(),folder=specialRootFolderV179_().createFolder("GALERIA_"+name.replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ _-]/g,"_").slice(0,70)+"_"+id.slice(0,8));sheets.g.appendRow([id,new Date(),name,String(d.description||"").trim(),folder.getId(),key,limit,d.isPublic===false?"NO":"SI",String(d.password||""),d.allowVideos===true?"SI":"NO",d.reactions===true?"SI":"NO",d.contest===true?"SI":"NO",d.hideAuthor===true?"SI":"NO","SI","","",String(d.createdBy||"ADM"),"",String(d.voteStart||""),String(d.voteEnd||""),d.showVotes===true?"SI":"NO","","","",""]);return {success:true,gallery:specialGalleryObjV179_(sheets.g.getRange(sheets.g.getLastRow(),1,1,sheets.g.getLastColumn()).getValues()[0],true)}}
function normalizeSpecialV179_(s){return String(s||"").trim().toLowerCase().replace(/^@/,'').replace(/\s+/g,'')}
function registerSpecialPhotographerV179_(d){var galleryId=String(d.galleryId||""),hit=specialGalleryRowV179_(galleryId);if(!hit)throw new Error("Galería no encontrada.");var sh=ensureSpecialGallerySheetsV179_().u,name=String(d.name||"").trim(),ig=normalizeSpecialV179_(d.instagram),wa=String(d.whatsapp||"").replace(/\D/g,'');if(name.length<2)throw new Error("Ingresá tu nombre.");var rows=specialRowsV179_(sh),found=null;for(var i=0;i<rows.length;i++){if(String(rows[i][1])!==galleryId||String(rows[i][7]||"").toUpperCase()==="NO")continue;var oldIg=normalizeSpecialV179_(rows[i][4]),oldWa=String(rows[i][5]||"").replace(/\D/g,'');if((ig&&oldIg&&ig===oldIg)||(wa&&oldWa&&(wa===oldWa||(wa.length>=8&&oldWa.length>=8&&wa.slice(-10)===oldWa.slice(-10))))){found={id:String(rows[i][0]),name:String(rows[i][3]||name),instagram:String(rows[i][4]||d.instagram||""),whatsapp:String(rows[i][5]||wa)};break}}
  if(found)return {success:true,photographer:found};var id=Utilities.getUuid();sh.appendRow([id,galleryId,new Date(),name,String(d.instagram||"").trim(),wa,"","SI"]);return {success:true,photographer:{id:id,name:name,instagram:String(d.instagram||""),whatsapp:wa}};
}
function setSpecialResultsRevealedV180_(d){if(String(d.pin||"")!=="3233")throw new Error("PIN inválido");var hit=specialGalleryRowV179_(d.galleryId);if(!hit)throw new Error("Galería no encontrada.");if(String(hit.r[11]||"").toUpperCase()!=="SI")throw new Error("La galería no está configurada como concurso.");ensureSpecialGallerySheetsV179_().g.getRange(hit.row,22).setValue(d.revealed===true?"SI":"NO");return {success:true,revealed:d.revealed===true};}
function setSpecialAwardV180_(d){
  if(String(d.pin||"")!=="3233")throw new Error("PIN inválido");
  var hit=specialGalleryRowV179_(d.galleryId);if(!hit)throw new Error("Galería no encontrada.");
  var p=String(d.photoId||""),sh=ensureSpecialGallerySheetsV179_().g,row=hit.row;
  if(!p)throw new Error("Falta la fotografía.");
  /* V235: Award1/2/3PhotoId son las columnas 23, 24 y 25. Antes se escribía en 22-24 y pisaba "ResultsRevealed". */
  var cols=[23,24,25];
  var clear=d.clear===true||String(d.clear)==="true";
  if(clear){cols.forEach(function(c){if(String(sh.getRange(row,c).getValue())===p)sh.getRange(row,c).clearContent();});return {success:true,cleared:true};}
  var place=Number(d.place||0);if(place<1||place>3)throw new Error("Premio inválido.");
  cols.forEach(function(c){if(String(sh.getRange(row,c).getValue())===p)sh.getRange(row,c).clearContent();});
  sh.getRange(row,cols[place-1]).setValue(p);
  return {success:true};
}
function ensureSpecialGallerySchemaV183_(){
  var s=ensureSpecialGallerySheetsV179_();
  var gh=["ID","Fecha","Nombre","Descripcion","FolderId","UploadKey","StorageLimitGB","Publica","Password","Videos","Reacciones","Concurso","OcultarAutor","Visible","CoverFileId","CoverUrl","CreatedBy","Eliminada","VoteStart","VoteEnd","ShowVotes","ResultsRevealed","Award1PhotoId","Award2PhotoId","Award3PhotoId","ComprimirAlSubir","DriveExterno","MaxFileMB","PermitirDescarga","PermitirSubidas"];
  if(s.g.getLastColumn()<gh.length)s.g.getRange(1,1,1,gh.length).setValues([gh]);
  var uh=["ID","GalleryID","Fecha","Nombre","Instagram","Whatsapp","LogoFileId","Activo","LogoUrl"];
  if(s.u.getLastColumn()<uh.length)s.u.getRange(1,1,1,uh.length).setValues([uh]);
  return s;
}
function specialDriveFolderIdV183_(value){
  var x=String(value||"").trim(); if(!x)return "";
  var m=x.match(/\/folders\/([A-Za-z0-9_-]+)/); if(m)return m[1];
  m=x.match(/[?&]id=([A-Za-z0-9_-]+)/); if(m)return m[1];
  if(/^[A-Za-z0-9_-]{20,}$/.test(x))return x;
  throw new Error("El enlace de Google Drive no parece ser una carpeta válida.");
}
function specialObjV183_(r,admin){
  var g=specialGalleryObjV179_(r,admin);g.compressOnUpload=String(r[25]||"").toUpperCase()==="SI";g.externalDriveFolderId=String(r[26]||"");g.externalDriveUrl=g.externalDriveFolderId?"https://drive.google.com/drive/folders/"+g.externalDriveFolderId:"";return g;
}
function createSpecialGalleryV183_(d){
  var r=createSpecialGalleryV179_(d),id=r.gallery.id,s=ensureSpecialGallerySchemaV183_(),hit=specialGalleryRowV179_(id),ext=specialDriveFolderIdV183_(d.externalDriveFolder||"");
  if(ext){try{DriveApp.getFolderById(ext)}catch(e){throw new Error("No se puede acceder a la carpeta de Google Drive indicada.");}}
  s.g.getRange(hit.row,26,1,2).setValues([[d.compressOnUpload===true?"SI":"NO",ext]]);
  return {success:true,gallery:specialObjV183_(s.g.getRange(hit.row,1,1,s.g.getLastColumn()).getValues()[0],true)};
}
function registerSpecialPhotographerV183_(d){
  var base=registerSpecialPhotographerV179_(d),s=ensureSpecialGallerySchemaV183_(),pid=String(base.photographer.id),rows=specialRowsV179_(s.u),row=null;
  for(var i=0;i<rows.length;i++)if(String(rows[i][0])===pid){row=i+2;break;}
  var logoUrl=String((row? s.u.getRange(row,9).getValue():"")||"");
  if(d.logoData&&row){var raw=String(d.logoData),m=raw.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);if(!m)throw new Error("El logo no es una imagen válida.");var bytes=Utilities.base64Decode(m[2]);if(bytes.length>1500000)throw new Error("El logo supera 1,5 MB.");var folder=DriveApp.getFolderById(String(specialGalleryRowV179_(d.galleryId).r[4])),file=folder.createFile(Utilities.newBlob(bytes,m[1],"LOGO_"+pid+"."+(m[1].indexOf("png")>=0?"png":"jpg")));if(AUTO_SHARE_IMAGES){try{file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW)}catch(_e){}}logoUrl=specialImageUrlV179_(file.getId());s.u.getRange(row,7,1,3).setValues([[file.getId(),"SI",logoUrl]]);}
  base.photographer.logoUrl=logoUrl;return base;
}
function removeSpecialPhotographerLogoV183_(d){
  var hit=specialGalleryRowV179_(d.galleryId);if(!hit)throw new Error("Galería no encontrada.");var s=ensureSpecialGallerySchemaV183_(),rows=specialRowsV179_(s.u),name=String(d.name||"").trim(),ig=normalizeSpecialV179_(d.instagram),wa=String(d.whatsapp||"").replace(/\D/g,'');for(var i=0;i<rows.length;i++){var r=rows[i];if(String(r[1])!==String(d.galleryId))continue;var same=(ig&&normalizeSpecialV179_(r[4])===ig)||(wa&&String(r[5]||"").replace(/\D/g,'')===wa)||(name&&String(r[3]||"").trim().toLowerCase()===name.toLowerCase());if(!same)continue;var fid=String(r[6]||"");if(fid){try{DriveApp.getFileById(fid).setTrashed(true)}catch(_e){}}s.u.getRange(i+2,7,1,3).setValues([["",String(r[7]||"SI"),""]]);return {success:true};}throw new Error("No encontramos el logo de ese fotógrafo.");
}

function specialGalleryReactionV235_(d){
  var galleryId=String(d.galleryId||''),photoId=String(d.photoId||''),type=String(d.reaction||'').toLowerCase(),token=String(d.reactionToken||'').trim();
  var hit=specialGalleryAnyRowV189_(galleryId);
  if(!hit||String(hit.r[17]||'').toUpperCase()==='SI')throw new Error('Galería no encontrada.');
  if(String(hit.r[13]||'').toUpperCase()==='NO')throw new Error('Galería no disponible.');
  if(String(hit.r[10]||'').toUpperCase()!=='SI')throw new Error('Las reacciones no están habilitadas.');
  if(['heart','fire','clap','like'].indexOf(type)<0)throw new Error('Reacción inválida.');
  if(!token)throw new Error('No se pudo identificar al visitante.');
  var s=ensureSpecialGallerySchemaV184_();
  if(photoId.indexOf('EXT_')!==0){
    var exists=specialRowsV179_(s.p).some(function(r){return String(r[0])===photoId&&String(r[1])===galleryId});
    if(!exists)throw new Error('Fotografía no encontrada.');
  }
  var lock=LockService.getScriptLock();lock.waitLock(8000);
  try{
    var rows=specialRowsV179_(s.r),found=-1,counts={heart:0,fire:0,clap:0,like:0};
    for(var i=0;i<rows.length;i++){
      var r=rows[i];if(String(r[1])!==galleryId||String(r[2])!==photoId)continue;
      var t=String(r[4]);if(counts[t]!=null)counts[t]++;
      if(found<0&&String(r[3])===token&&t===type)found=i+2;
    }
    var active;
    if(found>0){s.r.deleteRow(found);counts[type]=Math.max(0,counts[type]-1);active=false;}
    else{s.r.appendRow([Utilities.getUuid(),galleryId,photoId,token,type,new Date()]);counts[type]++;active=true;}
    return {success:true,reaction:type,active:active,count:counts[type],counts:counts};
  }finally{lock.releaseLock();}
}
function ensureSpecialGallerySchemaV184_(){if(SP_MEMO_&&SP_ENS_.s184)return SP_ENS_.s184;var _r=ensureSpecialGallerySchemaV184__raw();if(SP_MEMO_)SP_ENS_.s184=_r;return _r;}
function ensureSpecialGallerySchemaV184__raw(){
  var s=ensureSpecialGallerySchemaV183_(),ss=spSS_(),r=ss.getSheetByName("GaleriasEspecialesReacciones_Tomauno"),d=ss.getSheetByName("GaleriasEspecialesDescargas_Tomauno");
  var h=["ID","GalleryID","PhotoID","ReactionToken","Reaction","Fecha"];
  if(!r){r=ss.insertSheet("GaleriasEspecialesReacciones_Tomauno");r.getRange(1,1,1,h.length).setValues([h]);r.setFrozenRows(1);}
  var dh=["ID","GalleryID","PhotoID","Fecha","Usuario"];
  if(!d){d=ss.insertSheet("GaleriasEspecialesDescargas_Tomauno");d.getRange(1,1,1,dh.length).setValues([dh]);d.setFrozenRows(1);}
  return {g:s.g,p:s.p,u:s.u,v:s.v,r:r,d:d};
}
function setSpecialAwardV183_(d){return setSpecialAwardV180_(d);}
function setSpecialResultsRevealedV183_(d){return setSpecialResultsRevealedV180_(d);}


/* V189 - Galerías especiales: flujo estable, compresión predeterminada, acceso ADM, carga segura y configuración existente. */
function specialGalleryAnyRowV189_(id){
  var sh=ensureSpecialGallerySchemaV183_().g, rows=specialRowsV179_(sh);
  for(var i=0;i<rows.length;i++) if(String(rows[i][0])===String(id)) return {row:i+2,r:rows[i]};
  return null;
}
function specialObjV189_(r,admin){
  var g=specialObjV183_(r,admin);
  g.compressOnUpload = String(r[25]||'').trim()==='' ? true : String(r[25]).toUpperCase()==='SI';
  g.externalDriveFolderId=String(r[26]||'');
  g.externalDriveUrl=g.externalDriveFolderId?'https://drive.google.com/drive/folders/'+g.externalDriveFolderId:'';
  g.allowDownload=(String(r[28]||'').toUpperCase()==='SI');
  g.uploadEnabled=(String(r[29]||'').trim()==='' || String(r[29]).toUpperCase()==='SI');
  return g;
}
function countExternalImagesV189_(folderId){var n=0;try{var it=DriveApp.getFolderById(folderId).getFiles();while(it.hasNext()){var m=String(it.next().getMimeType()||'');if(/^image\/(jpeg|png|webp)$/i.test(m))n++;}}catch(e){}return n;}
function updateSpecialGalleryV189_(d){
  var hit=specialGalleryAnyRowV189_(d.id); if(!hit || String(hit.r[17]||'').toUpperCase()==='SI')throw new Error('Galería no encontrada.');
  var ext=specialDriveFolderIdV183_(d.externalDriveFolder||''); if(ext)DriveApp.getFolderById(ext);
  var sh=ensureSpecialGallerySchemaV183_().g,row=hit.row;
  sh.getRange(row,3,1,12).setValues([[String(d.name||'').trim(),String(d.description||'').trim(),String(hit.r[4]||''),String(d.uploadKey||'').trim(),Number(d.storageLimitGB||1),d.isPublic===false?'NO':'SI',(String(d.password||'')==='__KEEP__'?String(hit.r[8]||''):String(d.password||'')),d.allowVideos===true?'SI':'NO',d.reactions===true?'SI':'NO',d.contest===true?'SI':'NO',d.hideAuthor===true?'SI':'NO',String(hit.r[13]||'SI')]]);
  sh.getRange(row,19,1,3).setValues([[String(d.voteStart||''),String(d.voteEnd||''),(d.showVotes===true)?'SI':'NO']]);
  sh.getRange(row,26,1,2).setValues([[d.compressOnUpload===false?'NO':'SI',ext]]);
  return {success:true,gallery:specialObjV189_(sh.getRange(row,1,1,sh.getLastColumn()).getValues()[0],true)};
}
function registerSpecialPhotographerV189_(d){
  var base=registerSpecialPhotographerV183_(d);return base;
}
function setSpecialGalleryVisibilityV189_(d){var hit=specialGalleryAnyRowV189_(d.id);if(!hit)throw new Error('Galería no encontrada.');ensureSpecialGallerySchemaV183_().g.getRange(hit.row,14).setValue(d.visible===true?'SI':'NO');return {success:true,visible:d.visible===true};}
function deleteSpecialPhotoV189_(d){
  var hit=specialGalleryAnyRowV189_(d.galleryId);if(!hit)throw new Error('Galería no encontrada.');
  var s=ensureSpecialGallerySchemaV184_(),rows=specialRowsV179_(s.p),pid=String(d.photoId||''),fileId='';
  for(var i=0;i<rows.length;i++){if(String(rows[i][0])===pid&&String(rows[i][1])===String(d.galleryId)){fileId=String(rows[i][7]||'');s.p.deleteRow(i+2);break;}}
  if(!fileId)throw new Error('Fotografía no encontrada.');
  try{DriveApp.getFileById(fileId).setTrashed(true)}catch(e){}
  if(String(hit.r[14]||'')===fileId){var left=specialRowsV179_(s.p).filter(function(r){return String(r[1])===String(d.galleryId)&&String(r[12]||'PUBLICADA')==='PUBLICADA';})[0];s.g.getRange(hit.row,15,1,2).setValues(left?[[String(left[7]||''),String(left[11]||'')]]:[['','']]);}
  return {success:true,deleted:true};
}
function specialObjV190_(r,admin){
  var g=specialObjV189_(r,admin);
  g.maxFileMB=Number(r[27]||25); if(!(g.maxFileMB>0))g.maxFileMB=25;
  return g;
}
function firstExternalImageV190_(folderId){
  if(!folderId)return null;
  try{var f=DriveApp.getFolderById(folderId),it=f.getFiles();while(it.hasNext()){var x=it.next(),m=String(x.getMimeType()||'');if(/^image\/(jpeg|png|webp)$/i.test(m))return x;}}catch(e){}
  return null;
}
/* Asegura que la hoja tenga al menos n columnas (las escrituras a columnas nuevas no deben fallar en silencio). */
function spEnsureColsV239_(sh,n){try{var m=sh.getMaxColumns();if(m<n)sh.insertColumnsAfter(m,n-m);}catch(e){}}
function createSpecialGalleryV190_(d){
  var name=String(d.name||'').trim(),limit=Number(d.storageLimitGB||0);if(name.length<2)throw new Error('Falta el nombre.');if(!(limit>0))throw new Error('Límite de almacenamiento inválido.');
  var ext=specialDriveFolderIdV183_(d.externalDriveFolder||'');if(ext)DriveApp.getFolderById(ext);
  var originalKey=String(d.uploadKey||'').trim(), tempKey=originalKey||'__OPEN_UPLOAD__';
  var dd={};for(var kk in d)dd[kk]=d[kk];dd.uploadKey=tempKey;
  var base=createSpecialGalleryV183_(dd),id=base.gallery.id,s=ensureSpecialGallerySchemaV183_(),hit=specialGalleryAnyRowV189_(id),max=Number(d.maxFileMB||25);if(!(max>=5&&max<=25))max=25;
  spEnsureColsV239_(s.g,42);
  s.g.getRange(hit.row,6).setValue(originalKey);
  s.g.getRange(hit.row,26,1,3).setValues([[d.compressOnUpload===false?'NO':'SI',ext,max]]);
  s.g.getRange(hit.row,29).setValue(d.allowDownload===true?'SI':'NO');
  s.g.getRange(hit.row,30).setValue(d.uploadEnabled===false?'NO':'SI');
  s.g.getRange(hit.row,31).setValue(String(d.credits||'').slice(0,4000));
  s.g.getRange(hit.row,32,1,4).setValues([[d.tagsEnabled===true?'SI':'NO',d.tagApproval===false?'NO':'SI',d.tagsOverlay===true?'SI':'NO',d.leadsEnabled===true?'SI':'NO']]);
  s.g.getRange(hit.row,37).setValue(d.photoApproval===true?'SI':'NO');
  s.g.getRange(hit.row,40,1,2).setValues([[d.quickUpload===true?'SI':'NO',d.modelsMode===true?'SI':'NO']]);
  spPrivSaveV263_(s.g,hit.row,d);
  return {success:true,gallery:specialObjV191_(s.g.getRange(hit.row,1,1,s.g.getLastColumn()).getValues()[0],true)};
}
function updateSpecialGalleryV190_(d){
  var r=updateSpecialGalleryV189_(d),hit=specialGalleryAnyRowV189_(d.id),s=ensureSpecialGallerySchemaV183_(),max=Number(d.maxFileMB||25);if(!(max>=5&&max<=25))max=25;
  spEnsureColsV239_(s.g,42);
  s.g.getRange(hit.row,26,1,3).setValues([[d.compressOnUpload===false?'NO':'SI',specialDriveFolderIdV183_(d.externalDriveFolder||''),max]]);
  s.g.getRange(hit.row,29).setValue(d.allowDownload===true?'SI':'NO');
  s.g.getRange(hit.row,30).setValue(d.uploadEnabled===false?'NO':'SI');
  s.g.getRange(hit.row,31).setValue(String(d.credits||'').slice(0,4000));
  s.g.getRange(hit.row,32,1,4).setValues([[d.tagsEnabled===true?'SI':'NO',d.tagApproval===false?'NO':'SI',d.tagsOverlay===true?'SI':'NO',d.leadsEnabled===true?'SI':'NO']]);
  s.g.getRange(hit.row,37).setValue(d.photoApproval===true?'SI':'NO');
  s.g.getRange(hit.row,40,1,2).setValues([[d.quickUpload===true?'SI':'NO',d.modelsMode===true?'SI':'NO']]);
  spPrivSaveV263_(s.g,hit.row,d);
  return {success:true,gallery:specialObjV191_(s.g.getRange(hit.row,1,1,s.g.getLastColumn()).getValues()[0],true)};
}
function uploadSpecialPhotoV190_(d){
  var hit=specialGalleryAnyRowV189_(d.galleryId);if(!hit)throw new Error('Galería no encontrada.');
  var uploadEnabled=(String(hit.r[29]||'').trim()==='' || String(hit.r[29]).toUpperCase()==='SI');var isAdmUp=String(d.pin||'')==='3233';if(!uploadEnabled&&!isAdmUp)throw new Error('Esta galería no permite nuevas subidas.');var expected=String(hit.r[5]||'').trim(),provided=String(d.uploadKey||'').trim();if(expected&&provided!==expected&&!isAdmUp)throw new Error('La clave de carga es incorrecta.');
  var raw=String(d.imageData||''),m=raw.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);if(!m)throw new Error('Archivo de imagen inválido.');var bytes=Utilities.base64Decode(m[2]),max=Number(hit.r[27]||25);if(!(max>0))max=25;if(bytes.length>max*1048576)throw new Error('La fotografía '+String(d.fileName||'')+' supera el máximo de '+max+' MB.');
  var ps=ensureSpecialGallerySchemaV184_(),rows=specialRowsV179_(ps.p),used=0;rows.forEach(function(r){if(String(r[1])===String(d.galleryId)&&String(r[12]||'PUBLICADA')==='PUBLICADA')used+=Number(r[10]||0)});if(used+bytes.length>Number(hit.r[6]||1)*1073741824)throw new Error('Se alcanzó el límite de almacenamiento de la galería.');
  var pid=String(d.photographerId||''),pr=specialRowsV179_(ps.u).find(function(r){return String(r[0])===pid&&String(r[1])===String(d.galleryId)});if(!pr)throw new Error('Fotógrafo no registrado.');
  var mime=m[1].toLowerCase(),ext=mime.indexOf('png')>=0?'png':mime.indexOf('webp')>=0?'webp':'jpg',original=String(d.fileName||'foto.'+ext).replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ._ -]/g,'_').slice(0,140),file=DriveApp.getFolderById(String(hit.r[4])).createFile(Utilities.newBlob(bytes,mime,original));if(AUTO_SHARE_IMAGES){try{file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW)}catch(_e){}}
  var url=specialImageUrlV179_(file.getId()),id=Utilities.getUuid();spEnsureColsV239_(ps.p,14);ps.p.appendRow([id,String(d.galleryId),new Date(),pid,String(pr[3]||''),String(pr[4]||''),String(pr[5]||''),file.getId(),original,mime,bytes.length,url,(String(hit.r[36]||'').toUpperCase()==='SI'&&!isAdmUp?'PENDIENTE':'PUBLICADA'),String(d.fp||'').slice(0,160)]);specialDropListV238_(String(hit.r[4]));if(!String(hit.r[14]||'')&&!(String(hit.r[36]||'').toUpperCase()==='SI'&&!isAdmUp))ps.g.getRange(hit.row,15,1,2).setValues([[file.getId(),url]]);return {success:true,id:id,imageUrl:url,fileId:file.getId(),fileName:original};
}


/* V191 - correcciones de galerías especiales:
   - normaliza registros antiguos donde "SI" quedó en la columna DriveExterno
   - nunca elimina una carpeta externa vinculada
   - fotos externas + propias se leen sin confundir columnas
   - votación abierta si no hay fecha ni cierre explícito
*/
function v191ValidDriveId_(x){
  return /^[A-Za-z0-9_-]{20,}$/.test(String(x||'').trim());
}
function v191SpecialCols_(r){
  var ext=String(r[26]||'').trim(), max=Number(r[27]||25);
  /* Registros afectados por una versión anterior: col. 26="SI",
     col. 27 contiene realmente el ID externo y col. 28 el máximo. */
  if(!v191ValidDriveId_(ext) && v191ValidDriveId_(r[27])){
    ext=String(r[27]).trim();
    max=Number(r[28]||25);
  }
  if(!v191ValidDriveId_(ext)) ext='';
  if(!(max>=5&&max<=25)) max=25;
  return {external:ext,max:max};
}
function specialObjV191_(r,admin){
  var g=specialObjV189_(r,admin),c=v191SpecialCols_(r);
  g.externalDriveFolderId=c.external;
  g.externalDriveUrl=c.external?'https://drive.google.com/drive/folders/'+c.external:'';
  g.maxFileMB=c.max;
  /* V237: la clave de acceso de galerías privadas se muestra solo al administrador (panel ADM). */
  g.accessPassword=admin?String(r[8]||''):'';
  g.uploadKeyRequired=String(r[5]||'').trim()!=='';
  g.credits=String(r[30]||'');
  g.tagsEnabled=String(r[31]||'').toUpperCase()==='SI';
  g.tagApproval=String(r[32]||'SI').toUpperCase()!=='NO';
  g.tagsOverlay=String(r[33]||'').toUpperCase()==='SI';
  g.leadsEnabled=String(r[34]||'').toUpperCase()==='SI';
  g.views=Number(r[35]||0)||0;
  g.photoApproval=String(r[36]||'').toUpperCase()==='SI';
  g.quickUpload=String(r[39]||'').toUpperCase()==='SI';
  g.modelsMode=String(r[40]||'').toUpperCase()==='SI';
  g.privateModels=g.modelsMode&&String(r[41]||'').toUpperCase()==='SI';
  g.noSelfVote=String(r[42]||'').toUpperCase()==='SI';
  g.marksPublic=String(r[43]||'').toUpperCase()==='SI';
  g.hasMarksKey=!!String(r[44]||'').trim();
  if(admin)g.marksKey=String(r[44]||'');
  return g;
}
function getSpecialGalleriesV191_(admin){
  var cache=CacheService.getScriptCache();
  if(!admin&&!SP_FORCE_REFRESH_){var c0=cacheGetBigV238_(cache,'spglist_pub');if(c0)return c0;}
  var _ak='spglist_adm_'+spStampGet_()+'_'+(cache.get('spstampL')||'0');if(admin&&!SP_FORCE_REFRESH_){var c1=cacheGetBigV238_(cache,_ak);if(c1)return c1;}
  var prev=SP_NOLIVE_;if(!SP_FORCE_REFRESH_)SP_NOLIVE_=true;SP_LIVE_BUDGET_=2;
  try{var res=getSpecialGalleriesCoreV240_(admin);}finally{SP_NOLIVE_=prev;}
  if(!admin)cachePutBigV238_(cache,'spglist_pub',res,120);
  if(admin)cachePutBigV238_(cache,_ak,res,600);
  return res;
}
function getSpecialGalleriesCoreV240_(admin){
  var _castSum=spCastSummaryV244_(),_castEv=admin?spCastEventsV243_():{},_rmCnt={};
  if(admin){try{var _rsh=spSS_().getSheetByName('GaleriasEspecialesSolicitudes_Tomauno');if(_rsh&&_rsh.getLastRow()>1)specialRowsV179_(_rsh).forEach(function(r){if(String(r[4])==='PENDIENTE')_rmCnt[String(r[1])]=(_rmCnt[String(r[1])]||0)+1;});}catch(e){}}
  var s=ensureSpecialGallerySchemaV184_(),rows=specialRowsV179_(s.g),out=[],regBy={},firstReg={},pendPhBy={};
  specialRowsV179_(s.p).forEach(function(x){var gg=String(x[1]);if(!regBy[gg])regBy[gg]={};if(x[7])regBy[gg][String(x[7])]=1;var st=String(x[12]||'PUBLICADA').toUpperCase();if(st==='PUBLICADA'&&x[7]&&!firstReg[gg])firstReg[gg]=String(x[7]);if(st==='PENDIENTE')pendPhBy[gg]=(pendPhBy[gg]||0)+1;});
  var pendBy={},leadBy={};
  if(admin){var ts=ensureSpecialTagSheetsV239_();specialRowsV179_(ts.t).forEach(function(x){if(String(x[6])==='PENDIENTE')pendBy[String(x[1])]=(pendBy[String(x[1])]||0)+1;});specialRowsV179_(ts.l).forEach(function(x){if(String(x[11])==='NUEVO')leadBy[String(x[1])]=(leadBy[String(x[1])]||0)+1;});}
  rows.forEach(function(r){
    if(String(r[17]||'').toUpperCase()==='SI') return;
    var g=specialObjV191_(r,admin),coverId=String(g.coverFileId||''),first=null;
    if(!admin&&!g.visible)return;
    if(!coverId&&SP_NOLIVE_&&firstReg[g.id]){coverId=firstReg[g.id];g.coverFileId=coverId;g.coverUrl=specialImageUrlV179_(coverId);}
    if(!coverId&&SP_NOLIVE_){var _cc=spFirstCachedImageV244_(g);if(_cc){coverId=_cc;g.coverFileId=_cc;g.coverUrl=specialImageUrlV179_(_cc);spPersistCoverV244_(s.g,rows.indexOf(r)+2,_cc);}}
    if(!coverId&&!SP_NOLIVE_){
      try{
        var own=DriveApp.getFolderById(String(g.folderId||'')),it=own.getFiles();
        while(it.hasNext()){var f=it.next(),m=String(f.getMimeType()||'');if(/^image\/(jpeg|png|webp)$/i.test(m)){first=f;break}}
      }catch(e){}
      if(!first&&g.externalDriveFolderId) first=firstExternalImageV190_(g.externalDriveFolderId);
      if(first){
        coverId=first.getId();g.coverFileId=coverId;g.coverUrl=specialImageUrlV179_(coverId);
        try{s.g.getRange((rows.indexOf(r)+2),15,1,2).setValues([[coverId,g.coverUrl]])}catch(e){}
      }
    }
    g.photoCount+=specialExtraSmartV241_(g,regBy[g.id]||{},admin,r,rows.indexOf(r)+2,s.g);
    var _cs=_castSum[g.id];if(_cs){g.activeCastings=_cs.active;g.castingTitle=_cs.title;g.castingDate=_cs.date;if(admin){g.totalCastings=_cs.total;g.castEvents=(_castEv[g.id]||{}).count||0;}}else{g.activeCastings=0;}
    if(admin){g.removalRequests=_rmCnt[g.id]||0;}
    if(admin){g.pendingTags=pendBy[g.id]||0;g.newLeads=leadBy[g.id]||0;g.pendingPhotos=pendPhBy[g.id]||0;}
    if(admin||g.visible) out.push(g);
  });
  out.reverse();return {success:true,galleries:out};
}
function getSpecialGalleryByIdV191_(id,password,pin){
  var hit=specialGalleryAnyRowV189_(id);if(!hit||String(hit.r[17]||'').toUpperCase()==='SI')throw new Error('Galería no encontrada.');
  var admin=String(pin)==='3233',g=specialObjV191_(hit.r,admin);
  if(!admin&&!g.visible)throw new Error('Galería no disponible.');
  if(!admin&&g.passwordRequired){
    var actual=String(hit.r[8]||'');
    if(!password&&g.privateModels){g.modelsOnly=true;return {success:true,requiresPassword:false,modelsOnly:true,gallery:g};}
    if(!password)return {success:true,requiresPassword:true,gallery:{
      id:g.id,name:g.name,description:g.description,visible:g.visible,isPublic:false,coverUrl:g.coverUrl,
      allowVideos:g.allowVideos,reactions:g.reactions,contest:g.contest,hideAuthor:g.hideAuthor,showVotes:g.showVotes,
      voteStart:g.voteStart,voteEnd:g.voteEnd,resultsRevealed:g.resultsRevealed,compressOnUpload:g.compressOnUpload,
      externalDriveFolderId:g.externalDriveFolderId,maxFileMB:g.maxFileMB,allowDownload:false,uploadEnabled:g.uploadEnabled
    }};
    if(password!==actual&&!spCastByKeyV243_(id,password))throw new Error('Contraseña incorrecta.');
    g.__password=password;if(g.contest)g.voteAccessToken=specialVoteAccessTokenV180_(id,password);
  }else if(g.contest&&!admin) g.voteAccessToken='';
  return {success:true,requiresPassword:false,gallery:g};
}
/* ===== V238 · listados de carpetas de Drive con memoria temporal ===== */
var SP_FORCE_REFRESH_=false;
function cachePutBigV238_(cache,key,obj,ttl){
  try{
    var str=JSON.stringify(obj),parts=[],n=Math.ceil(str.length/50000)||1,put={};
    for(var i=0;i<n;i++)put[key+'_'+i]=str.slice(i*50000,(i+1)*50000);
    put[key+'_n']=String(n);cache.putAll(put,ttl);
  }catch(e){}
}
function cacheGetBigV238_(cache,key){
  try{
    var n=Number(cache.get(key+'_n')||0);if(!n)return null;
    var keys=[];for(var i=0;i<n;i++)keys.push(key+'_'+i);
    var got=cache.getAll(keys),str='';
    for(var j=0;j<n;j++){var p=got[key+'_'+j];if(p==null)return null;str+=p;}
    return JSON.parse(str);
  }catch(e){return null;}
}
function cacheDropBigV238_(cache,key){
  try{var n=Number(cache.get(key+'_n')||0),keys=[key+'_n'];for(var i=0;i<n;i++)keys.push(key+'_'+i);cache.removeAll(keys);}catch(e){}
}
/* Lista las imágenes de una carpeta. Memoria de 60 s (completa) y de 15 min (solo para contadores, allowStale). */
var SP_NOLIVE_=false;
function listFolderImagesV238_(folderId,allowStale){
  folderId=String(folderId||'');if(!folderId)return [];
  var cache=CacheService.getScriptCache(),kS='spfl_'+folderId,kL='spflL_'+folderId,hit;
  if(SP_NOLIVE_&&!SP_FORCE_REFRESH_){hit=cacheGetBigV238_(cache,kS)||cacheGetBigV238_(cache,kL);return hit||[];}
  if(!SP_FORCE_REFRESH_){
    hit=cacheGetBigV238_(cache,kS);if(hit)return hit;
    if(allowStale){hit=cacheGetBigV238_(cache,kL);if(hit)return hit;}
  }
  var out=[],it=DriveApp.getFolderById(folderId).getFiles();
  while(it.hasNext()){
    var f=it.next(),m=String(f.getMimeType()||'');
    if(!/^image\/(jpeg|png|webp)$/i.test(m))continue;
    out.push({id:f.getId(),name:f.getName(),t:f.getDateCreated().getTime()});
  }
  cachePutBigV238_(cache,kS,out,60);cachePutBigV238_(cache,kL,out,900);
  return out;
}
function specialDropListV238_(folderId){
  try{var c=CacheService.getScriptCache();cacheDropBigV238_(c,'spfl_'+folderId);cacheDropBigV238_(c,'spflL_'+folderId);cacheDropBigV238_(c,'spflP_'+folderId);}catch(e){}
}
/* Cantidad de fotos que están en las carpetas de Drive y todavía no figuran registradas en la planilla. */
function specialExtraCountV238_(g,reg,fresh){
  var n=0,seenF={},fids=[],bad=false;
  if(g.folderId)fids.push(String(g.folderId));
  if(g.externalDriveFolderId&&fids.indexOf(String(g.externalDriveFolderId))<0)fids.push(String(g.externalDriveFolderId));
  fids.forEach(function(fid){
    try{listFolderImagesV238_(fid,!fresh).forEach(function(f){if(reg[f.id]||seenF[f.id])return;seenF[f.id]=1;n++;});}catch(e){bad=true;}
  });
  if(bad)throw new Error('INDEXING');   /* lista incompleta: nunca se guarda un contador falso */
  return n;
}

function getSpecialGalleryPhotosV191_(id,password,pin){
  var hit=specialGalleryAnyRowV189_(id);if(!hit||String(hit.r[17]||'').toUpperCase()==='SI')throw new Error('Galería no encontrada.');
  var admin=String(pin)==='3233',isPrivate=String(hit.r[7]||'').toUpperCase()!=='SI';
  if(!admin&&isPrivate&&!spPassOkV243_(hit,password))throw new Error('Esta galería es privada. Ingresá la contraseña.');
  if(SP_BASE_){var _b=SP_BASE_;SP_BASE_=null;return _b;}
  var _pk='spph_'+id+'_'+(admin?'A':'P')+'_'+spStampGet_();
  if(!SP_FORCE_REFRESH_){var _ph=null;try{_ph=cacheGetBigV238_(CacheService.getScriptCache(),_pk);}catch(e0){}if(_ph){SP_INDEXING_=false;SP_INDEXED_=0;return _ph;}}
  var s=ensureSpecialGallerySchemaV184_(),g=specialObjV191_(hit.r,admin),rows=specialRowsV179_(s.p),out=[],seen={},regFiles={};
  var _vrd=spVRDV258_(s,id),votes=_vrd.v,counts={};
  votes.forEach(function(v){if(String(v[1])===String(id)){var k=String(v[2]);counts[k]=(counts[k]||0)+1;}});
  var downloads=_vrd.d,downloadCounts={};
  downloads.forEach(function(v){if(String(v[1])===String(id)){var k=String(v[2]);downloadCounts[k]=(downloadCounts[k]||0)+1;}});
  var reacts=_vrd.r,rc={};
  reacts.forEach(function(x){if(String(x[1])===String(id)){var k=String(x[2]),t=String(x[4]);if(!rc[k])rc[k]={heart:0,fire:0,clap:0,like:0};if(rc[k][t]!=null)rc[k][t]++;}});
  var awards={};if(hit.r[22])awards[String(hit.r[22])]='1º';if(hit.r[23])awards[String(hit.r[23])]='2º';if(hit.r[24])awards[String(hit.r[24])]='3º';
  var users={};specialRowsV179_(s.u).forEach(function(u){if(String(u[1])===String(id))users[String(u[0])]={name:String(u[3]||''),instagram:String(u[4]||''),logoUrl:String(u[8]||'')}});
  rows.forEach(function(r){
    if(String(r[1])!==String(id))return;
    if(r[7])regFiles[String(r[7])]=1;
    var stt=String(r[12]||'PUBLICADA').toUpperCase(),hidden=stt==='OCULTA',pending=stt==='PENDIENTE';
    if((hidden||pending)&&!admin)return;
    var pid=String(r[0]||'');if(seen[pid])return;seen[pid]=1;var u=users[String(r[3])]||{};
    out.push({id:pid,date:r[2]||'',photographerId:String(r[3]||''),author:String(r[4]||u.name||''),instagram:String(r[5]||u.instagram||''),logoUrl:u.logoUrl||'',fileId:String(r[7]||''),imageUrl:specialImageUrlV179_(r[7]),voteCount:counts[pid]||0,award:awards[pid]||'',reactions:rc[pid]||{heart:0,fire:0,clap:0,like:0},downloadCount:downloadCounts[pid]||0,fileName:String(r[8]||''),hidden:hidden,pending:pending});
  });
  /* V238: se leen la carpeta propia de la galería y la carpeta externa vinculada.
     Las fotos que alguien puso a mano en Drive aparecen solas, con sus votos, reacciones y descargas. */
  var folders=[],warning='';SP_INDEXING_=false;SP_INDEXED_=0;
  if(hit.r[4])folders.push(String(hit.r[4]));
  if(g.externalDriveFolderId&&folders.indexOf(String(g.externalDriveFolderId))<0)folders.push(String(g.externalDriveFolderId));
  folders.forEach(function(fid){
    try{
      var _st=listFolderImagesStepV253_(fid);if(!_st.done){SP_INDEXING_=true;SP_INDEXED_+=_st.list.length;}
      _st.list.forEach(function(f){
        var id2='EXT_'+f.id;if(seen[id2]||regFiles[f.id])return;seen[id2]=1;regFiles[f.id]=1;
        out.push({id:id2,date:new Date(f.t),taken:f.k?new Date(f.k):null,photographerId:'',author:'',instagram:'',logoUrl:'',fileId:f.id,imageUrl:specialImageUrlV179_(f.id),voteCount:counts[id2]||0,award:awards[id2]||'',external:true,hidden:false,fileName:f.name,downloadCount:downloadCounts[id2]||0,reactions:rc[id2]||{heart:0,fire:0,clap:0,like:0}});
      });
    }catch(e){warning='No se pudo leer una carpeta de Google Drive: '+e.message;}
  });
  out.reverse();var _res={success:true,photos:out,maxFileMB:g.maxFileMB,warning:warning,indexing:SP_INDEXING_,indexed:SP_INDEXED_};
  if(!SP_INDEXING_&&!warning){try{cachePutBigV238_(CacheService.getScriptCache(),_pk,_res,600);}catch(e2){}}
  return _res;
}

function deleteSpecialGalleryV191_(d){
  if(String(d.confirm||'')!=='ELIMINAR')throw new Error('Confirmación inválida.');
  var hit=specialGalleryAnyRowV189_(d.id);if(!hit)throw new Error('Galería no encontrada.');
  var s=ensureSpecialGallerySchemaV184_(),cols=v191SpecialCols_(hit.r),owned=String(hit.r[4]||'');
  /* folderId (col.5) es la carpeta propia de la galería. El Drive externo
     es solamente una fuente vinculada y jamás se envía a la papelera. */
  if(owned && owned!==cols.external){
    var shared=false;
    try{var allRows=specialRowsV179_(s.g);for(var si=0;si<allRows.length;si++){if(String(allRows[si][0])!==String(d.id)&&String(allRows[si][17]||'').toUpperCase()!=='SI'&&String(allRows[si][4]||'')===owned){shared=true;break}}}catch(_shareErr){}
    if(!shared){try{DriveApp.getFolderById(owned).setTrashed(true)}catch(e){}}
  }
  var _ts=null;try{_ts=ensureSpecialTagSheetsV239_()}catch(_e){}
  [s.p,s.u,s.v,s.r,s.d,_ts&&_ts.t,_ts&&_ts.l].forEach(function(sh){if(!sh)return;spFilterRowsV243_(sh,function(r){return String(r[1])!==String(d.id);});});
  try{var _ua=spSS_().getSheetByName('Galerias_Uploads_Actividad');if(_ua)spFilterRowsV243_(_ua,function(r){return String(r[2])!==String(d.id);});}catch(_e2){}
  try{var _mg=spSS_().getSheetByName('Mensajes_Modelos_Tomauno');if(_mg)spFilterRowsV243_(_mg,function(r){return String(r[1])!==String(d.id);});}catch(_e3){}
  s.g.deleteRow(hit.row);
  return {success:true,id:d.id,deleted:true,externalFolderPreserved:!!cols.external};
}
function voteSpecialPhotoV191_(d){
  var galleryId=String(d.galleryId||''),photoId=String(d.photoId||''),token=String(d.voterToken||'').trim(),finger=String(d.fingerprint||'').trim(),hit=specialGalleryAnyRowV189_(galleryId);
  if(!hit)throw new Error('Galería no encontrada.');
  var g=specialObjV191_(hit.r,false),state=specialVoteStateV180_(hit.r),isAdm=String(d.pin||'')==='3233';
  if(!g.visible||!g.contest)throw new Error('La votación no está disponible.');
  if(state!=='ABIERTA')throw new Error(state==='PENDIENTE'?'La votación todavía no comenzó.':'La votación está cerrada.');
  if(g.passwordRequired&&!isAdm){var expected=specialVoteAccessTokenV180_(galleryId,String(hit.r[8]||''));if(String(d.accessToken||'')!==expected)throw new Error('Acceso de votación no autorizado.');}
  if(!token)throw new Error('No se pudo identificar al votante.');
  var s=ensureSpecialGallerySchemaV184_();
  /* V235: se valida contra la hoja de fotos; ya no se recorre toda la galería (ni Drive) en cada voto. */
  if(photoId.indexOf('EXT_')!==0&&!specialRowsV179_(s.p).some(function(r){return String(r[0])===photoId&&String(r[1])===galleryId&&String(r[12]||'PUBLICADA').toUpperCase()==='PUBLICADA'}))throw new Error('Fotografía no encontrada.');
  var lock=LockService.getScriptLock();lock.waitLock(8000);
  try{
    var votes=specialRowsV179_(s.v);
    if(votes.some(function(r){return String(r[1])===galleryId&&String(r[2])===photoId&&(String(r[3])===token||(finger&&String(r[4])===finger))}))throw new Error('Ya votaste esta fotografía.');
    s.v.appendRow([Utilities.getUuid(),galleryId,photoId,token,finger,new Date()]);
    var count=votes.filter(function(r){return String(r[1])===galleryId&&String(r[2])===photoId}).length+1;
    return {success:true,voteCount:count};
  }finally{lock.releaseLock();}
}

/* V197 - estado del voto por navegador + quitar voto. */
/* ===== V239 · Etiquetas de personas y "Soy yo!" ===== */
var SP_ROLES_V239_={modelo:1,maquillaje:1,estilismo:1,diseno:1,accesorios:1,fotografia:1,peinado:1,produccion:1,lugar:1,instituto:1,profesor:1,asistente:1,baile:1,musica:1,actuacion:1,otro:1};
function spCleanTextV239_(v,max){return String(v==null?'':v).replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,max||80);}
function spCleanIgV239_(v){var t=String(v||'').trim();t=t.replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/[?#].*$/,'').replace(/\/+$/,'').replace(/^@/,'');return /^[A-Za-z0-9._]{1,40}$/.test(t)?t.toLowerCase():'';}
function spCleanPhoneV239_(v){var t=String(v||'').replace(/[^0-9+]/g,'');return t.length>=6&&t.length<=18?t:'';}
function spCleanEmailV239_(v){var t=String(v||'').trim().toLowerCase();return(/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(t)&&t.length<=80)?t:'';}
function spTagKeyV239_(role,ig,nm){return String(role||'otro')+'|'+(String(ig||'').toLowerCase()||String(nm||'').toLowerCase());}
function spPersonKeyV239_(ig,nm){return String(ig||'').toLowerCase()||String(nm||'').toLowerCase();}
function spRateV239_(token,n,limit){
  var c=CacheService.getScriptCache(),k='sprate_'+String(token).slice(0,60),cur=Number(c.get(k)||0);
  if(cur+n>limit)throw new Error('Demasiados envíos seguidos. Probá de nuevo en un rato.');
  c.put(k,String(cur+n),3600);
}
function ensureSpecialTagSheetsV239_(){if(SP_MEMO_&&SP_ENS_.tags)return SP_ENS_.tags;var _r=ensureSpecialTagSheetsV239__raw();if(SP_MEMO_)SP_ENS_.tags=_r;return _r;}
function ensureSpecialTagSheetsV239__raw(){
  var ss=spSS_(),t=ss.getSheetByName("GaleriasEspecialesEtiquetas_Tomauno"),l=ss.getSheetByName("GaleriasEspecialesContactos_Tomauno");
  var th=["ID","GalleryID","PhotoID","Rol","Nombre","Instagram","Estado","Fecha","Token","Origen"];
  var lh=["ID","GalleryID","PhotoID","Rol","Nombre","Instagram","Whatsapp","Email","Mensaje","Fecha","Token","Estado"];
  if(!t){t=ss.insertSheet("GaleriasEspecialesEtiquetas_Tomauno");t.getRange(1,1,1,th.length).setValues([th]);t.setFrozenRows(1);}
  if(!l){l=ss.insertSheet("GaleriasEspecialesContactos_Tomauno");l.getRange(1,1,1,lh.length).setValues([lh]);l.setFrozenRows(1);}
  return {t:t,l:l};
}
function spAppendRowsV239_(sh,rows){
  if(!rows.length)return;
  var start=sh.getLastRow()+1,end=start+rows.length-1;
  if(end>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),end-sh.getMaxRows());
  sh.getRange(start,1,rows.length,rows[0].length).setValues(rows);
}
function spGalleryForWriteV239_(d,needFlag){
  var admin=String(d.pin||'')==='3233',gid=String(d.galleryId||''),hit=specialGalleryAnyRowV189_(gid);
  if(!hit||String(hit.r[17]||'').toUpperCase()==='SI')throw new Error('Galería no encontrada.');
  var g=specialObjV191_(hit.r,admin);
  if(!admin){
    if(!g.visible)throw new Error('Galería no disponible.');
    if(needFlag&&!g[needFlag])throw new Error(needFlag==='tagsEnabled'?'Las etiquetas no están habilitadas en esta galería.':'Esta opción no está habilitada en esta galería.');
    if(g.passwordRequired&&!spPassOkV243_(hit,d.password))throw new Error('Esta galería es privada.');
  }
  return {admin:admin,gid:gid,hit:hit,g:g};
}
/* Ids de fotos válidas (visibles para el público; el ADM también puede usar las ocultas). */
function spValidPhotoIdsV239_(hit,ids,admin){
  var gid=String(hit.r[0]),s=ensureSpecialGallerySchemaV184_(),rows=specialRowsV179_(s.p),need={},ok={},hid={};
  ids.forEach(function(i){need[i]=1;});
  rows.forEach(function(r){
    if(String(r[1])!==gid)return;var pid=String(r[0]);
    var st0=String(r[12]||'PUBLICADA').toUpperCase();if(st0==='OCULTA'||st0==='PENDIENTE'){hid[pid]=1;if(!admin)return;}
    if(need[pid])ok[pid]=1;
  });
  var anyExt=ids.some(function(i){return i.indexOf('EXT_')===0&&!ok[i]&&!hid[i];});
  if(anyExt){
    var fids=[];if(hit.r[4])fids.push(String(hit.r[4]));
    var ex=v191SpecialCols_(hit.r).external;if(ex&&fids.indexOf(ex)<0)fids.push(ex);
    var have={};fids.forEach(function(f){try{listFolderImagesV238_(f,true).forEach(function(x){have['EXT_'+x.id]=1;});}catch(e){}});
    ids.forEach(function(i){if(!ok[i]&&!hid[i]&&have[i])ok[i]=1;});
  }
  return ok;
}
function addSpecialTagsV239_(d){
  var w=spGalleryForWriteV239_(d,'tagsEnabled'),admin=w.admin,gid=w.gid,g=w.g,token=String(d.reactionToken||'').trim();
  if(!admin&&!token)throw new Error('No se pudo identificar al visitante.');
  var photoIds=(d.photoIds||[]).map(String).filter(Boolean).slice(0,80),tags=(d.tags||[]).slice(0,12),clean=[];
  if(!photoIds.length||!tags.length)throw new Error('Faltan datos.');
  tags.forEach(function(t){
    var role=String(t&&t.role||'otro').toLowerCase();if(!SP_ROLES_V239_[role])role='otro';
    var ig=spCleanIgV239_(t&&t.instagram),nm=spCleanTextV239_(t&&t.name,60);
    if(!ig&&!nm)return;clean.push({role:role,ig:ig,nm:nm});
  });
  if(!clean.length)throw new Error('Escribí un nombre o un @usuario.');
  if(!admin)spRateV239_(token,photoIds.length*clean.length,400);
  var valid=spValidPhotoIdsV239_(w.hit,photoIds,admin),sh=ensureSpecialTagSheetsV239_().t;
  var lock=LockService.getScriptLock();lock.waitLock(8000);
  var added=[],skipped=0,status=admin?'PUBLICADA':(g.tagApproval?'PENDIENTE':'PUBLICADA');
  try{
    var rows=specialRowsV179_(sh),byPhoto={},newRows=[];
    rows.forEach(function(r){if(String(r[1])!==gid||String(r[6])==='ELIMINADA')return;var k=String(r[2]);(byPhoto[k]=byPhoto[k]||[]).push(r);});
    photoIds.forEach(function(pid){
      if(!valid[pid]){skipped+=clean.length;return;}
      var cur=byPhoto[pid]=byPhoto[pid]||[];
      clean.forEach(function(t){
        var key=spTagKeyV239_(t.role,t.ig,t.nm);
        if(cur.some(function(r){return spTagKeyV239_(String(r[3]),String(r[5]),String(r[4]))===key;})||cur.length>=12){skipped++;return;}
        var id=Utilities.getUuid(),row=[id,gid,pid,t.role,t.nm,t.ig,status,new Date(),token,admin?'ADM':'PUBLICO'];
        newRows.push(row);cur.push(row);added.push({photoId:pid,id:id,role:t.role,name:t.nm,instagram:t.ig,status:status});
      });
    });
    spAppendRowsV239_(sh,newRows);
  }finally{lock.releaseLock();}
  return {success:true,added:added,skipped:skipped,status:status};
}
/* Marca como ELIMINADA (baja lógica). Un visitante solo puede quitar lo que él mismo puso. */
function deleteSpecialTagV239_(d){
  var admin=String(d.pin||'')==='3233',gid=String(d.galleryId||''),token=String(d.reactionToken||'').trim(),sh=ensureSpecialTagSheetsV239_().t;
  var rows=specialRowsV179_(sh),n=0,ids=[];
  var lock=LockService.getScriptLock();lock.waitLock(8000);
  try{
    var col=rows.map(function(r){return [r[6]];}),changed=false;
    if(String(d.scope||'')==='person'){
      if(!admin)throw new Error('PIN inválido');
      var ig=spCleanIgV239_(d.instagram),nm=spCleanTextV239_(d.name,60).toLowerCase(),role=String(d.role||'').toLowerCase();
      rows.forEach(function(r,i){
        if(String(r[1])!==gid||String(r[6])==='ELIMINADA')return;
        var same=ig?String(r[5]).toLowerCase()===ig:(!String(r[5])&&String(r[4]).toLowerCase()===nm);
        if(same&&(!role||String(r[3])===role)){col[i][0]='ELIMINADA';ids.push(String(r[0]));n++;changed=true;}
      });
    }else{
      var tid=String(d.tagId||'');
      rows.forEach(function(r,i){
        if(String(r[0])!==tid||String(r[1])!==gid||String(r[6])==='ELIMINADA')return;
        if(admin||(token&&String(r[8])===token)){col[i][0]='ELIMINADA';ids.push(tid);n++;changed=true;}
      });
      if(!n)throw new Error('No se pudo quitar la etiqueta.');
    }
    if(changed)sh.getRange(2,7,col.length,1).setValues(col);
  }finally{lock.releaseLock();}
  return {success:true,deleted:n,ids:ids};
}
/* El ADM aprueba o rechaza etiquetas pendientes, de a un grupo (rol + persona) o todas. */
function reviewSpecialTagsV239_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var gid=String(d.galleryId||''),act=String(d.decision||''),key=String(d.key||''),all=d.all===true||String(d.all)==='true';
  if(act!=='approve'&&act!=='reject')throw new Error('Acción inválida.');
  var sh=ensureSpecialTagSheetsV239_().t,rows=specialRowsV179_(sh),n=0,col=rows.map(function(r){return [r[6]];});
  rows.forEach(function(r,i){
    if(String(r[1])!==gid||String(r[6])!=='PENDIENTE')return;
    if(all||spTagKeyV239_(String(r[3]),String(r[5]),String(r[4]))===key){col[i][0]=act==='approve'?'PUBLICADA':'ELIMINADA';n++;}
  });
  if(n)sh.getRange(2,7,col.length,1).setValues(col);
  return {success:true,changed:n};
}
/* Bandeja del ADM: etiquetas agrupadas por rol + persona. */
function specialTagInboxV239_(gid){
  var rows=specialRowsV179_(ensureSpecialTagSheetsV239_().t),groups={},order=[];
  rows.forEach(function(r){
    if(String(r[1])!==String(gid)||String(r[6])==='ELIMINADA')return;
    var key=spTagKeyV239_(String(r[3]),String(r[5]),String(r[4])),g=groups[key];
    if(!g){g=groups[key]={key:key,role:String(r[3]),name:String(r[4]),instagram:String(r[5]),pending:0,published:0,photoIds:[]};order.push(key);}
    if(String(r[6])==='PENDIENTE')g.pending++;else g.published++;
    if(g.photoIds.length<8)g.photoIds.push(String(r[2]));
  });
  var out=order.map(function(k){return groups[k];});
  out.sort(function(a,b){return (b.pending-a.pending)||((b.pending+b.published)-(a.pending+a.published));});
  return {success:true,groups:out};
}
function addSpecialLeadV239_(d){
  var w=spGalleryForWriteV239_(d,'leadsEnabled'),gid=w.gid,token=String(d.reactionToken||'').trim();
  if(!token)throw new Error('No se pudo identificar al visitante.');
  if(!(d.consent===true||String(d.consent)==='true'))throw new Error('Tenés que aceptar que Tomauno pueda contactarte.');
  var pid=String(d.photoId||''),role=String(d.role||'otro').toLowerCase();if(!SP_ROLES_V239_[role])role='otro';
  var nm=spCleanTextV239_(d.name,60),ig=spCleanIgV239_(d.instagram),wa=spCleanPhoneV239_(d.whatsapp),em=spCleanEmailV239_(d.email),msg=spCleanTextV239_(d.message,200);
  if(nm.length<2)throw new Error('Escribí tu nombre.');
  if(!ig&&!wa&&!em)throw new Error('Dejá al menos un dato de contacto: Instagram, WhatsApp o email.');
  var valid=spValidPhotoIdsV239_(w.hit,[pid],false);if(!valid[pid])throw new Error('Fotografía no encontrada.');
  spRateV239_(token,1,25);
  var sh=ensureSpecialTagSheetsV239_().l,lock=LockService.getScriptLock();lock.waitLock(8000);
  try{
    var rows=specialRowsV179_(sh),mine=0,pk=spPersonKeyV239_(ig||wa||em,nm);
    for(var i=0;i<rows.length;i++){
      var r=rows[i];if(String(r[1])!==gid||String(r[2])!==pid||String(r[11])==='ELIMINADO')continue;
      mine++;
      if(String(r[10])===token||spPersonKeyV239_(String(r[5])||String(r[6])||String(r[7]),String(r[4]))===pk)throw new Error('Ya dejaste tus datos en esta foto.');
    }
    if(mine>=12)throw new Error('Esta foto ya tiene el máximo de personas (12).');
    spAppendRowsV239_(sh,[[Utilities.getUuid(),gid,pid,role,nm,ig,wa,em,msg,new Date(),token,'NUEVO']]);
  }finally{lock.releaseLock();}
  return {success:true};
}
function specialLeadsV239_(gid){
  var rows=specialRowsV179_(ensureSpecialTagSheetsV239_().l),out=[];
  rows.forEach(function(r){
    if(String(r[1])!==String(gid)||String(r[11])==='ELIMINADO')return;
    out.push({id:String(r[0]),photoId:String(r[2]),role:String(r[3]),name:String(r[4]),instagram:String(r[5]),whatsapp:String(r[6]),email:String(r[7]),message:String(r[8]),date:r[9],status:String(r[11])});
  });
  return {success:true,leads:out};
}
function deleteSpecialLeadV239_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var sh=ensureSpecialTagSheetsV239_().l,rows=specialRowsV179_(sh),col=rows.map(function(r){return [r[11]];}),n=0,gid=String(d.galleryId||''),id=String(d.id||''),pk=String(d.person||'');
  rows.forEach(function(r,i){
    if(String(r[1])!==gid||String(r[11])==='ELIMINADO')return;
    var hitRow=id?String(r[0])===id:(pk&&spPersonKeyV239_(String(r[5])||String(r[6])||String(r[7]),String(r[4]))===pk);
    if(hitRow){col[i][0]='ELIMINADO';n++;}
  });
  if(n)sh.getRange(2,12,col.length,1).setValues(col);
  return {success:true,deleted:n};
}
function markSpecialLeadsSeenV239_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var sh=ensureSpecialTagSheetsV239_().l,rows=specialRowsV179_(sh),col=rows.map(function(r){return [r[11]];}),n=0;
  rows.forEach(function(r,i){if(String(r[1])===String(d.galleryId||'')&&String(r[11])==='NUEVO'){col[i][0]='VISTO';n++;}});
  if(n)sh.getRange(2,12,col.length,1).setValues(col);
  return {success:true,changed:n};
}
/* Fotos de la galería + etiquetas (todos) + contactos (solo ADM). */
/* ===== V240 · visitas, aprobación de fotos, portada, avisos y fotógrafos ===== */
function spCountViewV240_(gid,token){
  try{
    var c=CacheService.getScriptCache(),k='spview_'+gid+'_'+String(token||'anon').slice(0,60);
    if(c.get(k))return;c.put(k,'1',21600);
    var hit=specialGalleryRowV179_(gid);if(!hit)return;
    var lock=LockService.getScriptLock();lock.waitLock(3000);
    try{var sh=ensureSpecialGallerySchemaV184_().g;spEnsureColsV239_(sh,37);sh.getRange(hit.row,36).setValue((Number(sh.getRange(hit.row,36).getValue()||0)||0)+1);}
    finally{lock.releaseLock();}
  }catch(e){}
}
function approveSpecialPhotosV240_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var gid=String(d.galleryId||''),dec=String(d.decision||''),all=d.all===true||String(d.all)==='true';
  var ids={};(d.ids||[]).forEach(function(i){ids[String(i)]=1});
  if(dec!=='approve'&&dec!=='reject')throw new Error('Acción inválida.');
  var sh=ensureSpecialGallerySchemaV184_().p,rows=specialRowsV179_(sh),col=rows.map(function(r){return [r[12]]}),n=0;
  rows.forEach(function(r,i){
    if(String(r[1])!==gid||String(r[12]||'').toUpperCase()!=='PENDIENTE')return;
    if(all||ids[String(r[0])]){col[i][0]=dec==='approve'?'PUBLICADA':'OCULTA';n++;}
  });
  if(n)sh.getRange(2,13,col.length,1).setValues(col);
  try{cacheDropBigV238_(CacheService.getScriptCache(),'spglist_pub');}catch(e){}
  return {success:true,changed:n};
}
function setSpecialCoverV240_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var hit=specialGalleryRowV179_(d.galleryId);if(!hit)throw new Error('Galería no encontrada.');
  var pid=String(d.photoId||''),fid='';
  if(pid.indexOf('EXT_')===0)fid=pid.slice(4);
  else{var rows=specialRowsV179_(ensureSpecialGallerySchemaV184_().p);for(var i=0;i<rows.length;i++){if(String(rows[i][0])===pid&&String(rows[i][1])===String(d.galleryId)){fid=String(rows[i][7]||'');break;}}}
  if(!fid)throw new Error('Fotografía no encontrada.');
  var sh=ensureSpecialGallerySheetsV179_().g,url=specialImageUrlV179_(fid);
  sh.getRange(hit.row,15,1,2).setValues([[fid,url]]);
  try{cacheDropBigV238_(CacheService.getScriptCache(),'spglist_pub');}catch(e){}
  return {success:true,coverFileId:fid,coverUrl:url};
}
function specialAlertsV240_(){
  var s=ensureSpecialGallerySchemaV184_(),ts=ensureSpecialTagSheetsV239_(),gal={},order=[];
  specialRowsV179_(s.g).forEach(function(r){if(String(r[17]||'').toUpperCase()==='SI')return;gal[String(r[0])]={id:String(r[0]),name:String(r[2]||''),newLeads:0,pendingTags:0,pendingPhotos:0,lastLead:null};order.push(String(r[0]));});
  specialRowsV179_(ts.t).forEach(function(x){var g=gal[String(x[1])];if(g&&String(x[6])==='PENDIENTE')g.pendingTags++;});
  specialRowsV179_(ts.l).forEach(function(x){var g=gal[String(x[1])];if(!g||String(x[11])!=='NUEVO')return;g.newLeads++;var t=new Date(x[9]).getTime()||0;if(!g.lastLead||t>=g.lastLead.t)g.lastLead={t:t,name:String(x[4]),photoId:String(x[2])};});
  specialRowsV179_(s.p).forEach(function(x){var g=gal[String(x[1])];if(g&&String(x[12]||'').toUpperCase()==='PENDIENTE')g.pendingPhotos++;});
  var ce=spCastEventsV243_();order.forEach(function(k){var e=ce[k];gal[k].castEvents=e?e.count:0;gal[k].castText=e?e.text:'';gal[k].castCid=e?(e.cid||''):'';gal[k].castTab=e?(e.tab||''):'';gal[k].castPid=e?(e.pid||''):'';gal[k].castWho=e?(e.who||''):'';gal[k].castT=e?(e.last||0):0;});
  try{var _rm={},_rmt={},_um={},_rmT={};specialRowsV179_(ensureRemovalSheetV244_()).forEach(function(r){if(String(r[4])==='PENDIENTE'){var gk=String(r[1]);_rm[gk]=(_rm[gk]||0)+1;_rmt[gk]=String(r[2]);var _dd=(r[3] instanceof Date)?r[3].getTime():0;if(_dd>(_rmT[gk]||0))_rmT[gk]=_dd;}});specialRowsV179_(ensureSpecialGallerySchemaV184_().u).forEach(function(u){_um[String(u[0])]=String(u[3]||'');});order.forEach(function(k){gal[k].removals=_rm[k]||0;gal[k].removalT=_rmT[k]||0;gal[k].removalText=_rm[k]?(_um[_rmt[k]]||'Una modelo')+' pidió ocultar o eliminar fotos':'';});}catch(e){}
  try{var _mm=spMsgUnreadAdminV260_();order.forEach(function(k){var m=_mm[k];gal[k].modelMsgs=m?m.count:0;gal[k].msgWho=m?m.who:'';gal[k].msgLast=m?m.last:'';gal[k].msgT=m?m.t:0;});}catch(_em){}
  var _up={},_uw={},_ut={};try{getSpecialUploadUnreadV243_('ADM').galleries.forEach(function(x){_up[x.id]=x.count;_uw[x.id]=x.who||[];_ut[x.id]=x.last||0;});}catch(e){}
  order.forEach(function(k){gal[k].newUploads=_up[k]||0;gal[k].uplWho=_uw[k]||[];gal[k].uplT=_ut[k]||0;});
  var out=order.map(function(k){return gal[k]}).filter(function(g){return g.newLeads||g.pendingTags||g.pendingPhotos||g.castEvents||g.newUploads||g.removals||g.modelMsgs});
  return {success:true,galleries:out};
}
function specialPhotographersV240_(gid){
  var s=ensureSpecialGallerySchemaV184_(),cnt={};
  specialRowsV179_(s.p).forEach(function(r){if(String(r[1])===String(gid)&&r[3]){var k=String(r[3]);cnt[k]=(cnt[k]||0)+1;}});
  var out=[],_mu=spMsgUnreadByPidV260_(gid);
  specialRowsV179_(s.u).forEach(function(u){if(String(u[1])!==String(gid))return;out.push({id:String(u[0]),name:String(u[3]||''),instagram:String(u[4]||''),whatsapp:String(u[5]||''),photos:cnt[String(u[0])]||0,date:u[2]||'',model:spModelObjV242_(u),note:String(u[19]||''),unread:_mu[String(u[0])]||0});});
  out.sort(function(a,b){return b.photos-a.photos;});
  return {success:true,photographers:out};
}

/* ===== V241 · conteo de fotos de carpetas de Drive: se guarda en la hoja para no perderlo ===== */
function specialFolderIdsV241_(g){
  var fids=[];if(g.folderId)fids.push(String(g.folderId));
  if(g.externalDriveFolderId&&fids.indexOf(String(g.externalDriveFolderId))<0)fids.push(String(g.externalDriveFolderId));
  return fids;
}
function specialExtraCachedV241_(g,reg){
  var c=CacheService.getScriptCache(),n=0,seenF={},fids=specialFolderIdsV241_(g);
  for(var i=0;i<fids.length;i++){
    var hit=cacheGetBigV238_(c,'spfl_'+fids[i])||cacheGetBigV238_(c,'spflL_'+fids[i]);
    if(!hit)return null;
    hit.forEach(function(f){if(reg[f.id]||seenF[f.id])return;seenF[f.id]=1;n++;});
  }
  return n;
}
var SP_LIVE_BUDGET_=0;
function spPersistExtraV241_(sh,row,rowData,ex,live){
  try{
    if(!live)return;
    var prev=rowData[37],age=Date.now()-(Number(rowData[38])||0);
    if(prev!==''&&prev!==undefined&&Number(prev)===ex&&age<60000)return;
    spEnsureColsV239_(sh,39);sh.getRange(row,38,1,2).setValues([[ex,Date.now()]]);try{CacheService.getScriptCache().put('spstampL',String(Date.now()),21600);}catch(eL){}
  }catch(e){}
}
function specialExtraSmartV241_(g,reg,admin,rowData,row,sh){
  var saved=(rowData[37]===''||rowData[37]===undefined)?null:Number(rowData[37]),ex=null,live=false,age=Date.now()-(Number(rowData[38])||0);
  if(SP_FORCE_REFRESH_||!SP_NOLIVE_){try{ex=specialExtraCountV238_(g,reg,true);live=true;}catch(eI){ex=(saved!==null)?saved:0;live=false;}}
  else{
    ex=specialExtraCachedV241_(g,reg);
    if(ex===null){
      if(saved!==null&&Number(rowData[38])>0)ex=saved;
      else if(SP_LIVE_BUDGET_>0){
        SP_LIVE_BUDGET_--;var p0=SP_NOLIVE_;SP_NOLIVE_=false;
        try{ex=specialExtraCountV238_(g,reg,false);live=true;}catch(eI){ex=(saved!==null)?saved:0;live=false;}finally{SP_NOLIVE_=p0;}
      }else ex=(saved!==null)?saved:0;
    }
  }
  spPersistExtraV241_(sh,row,rowData,ex,live);
  return ex;
}
/* El ADM corrige nombre / Instagram / WhatsApp de un fotógrafo: se actualiza en TODAS sus fotos. */
function updateSpecialPhotographerV241_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var gid=String(d.galleryId||''),pid=String(d.photographerId||''),name=String(d.name||'').trim(),ig=String(d.instagram||'').trim(),wa=String(d.whatsapp||'').trim();
  if(name.length<2)throw new Error('Escribí el nombre (mínimo 2 letras).');
  if(!pid)throw new Error('Esta foto no tiene un fotógrafo registrado.');
  var s=ensureSpecialGallerySchemaV184_(),urows=specialRowsV179_(s.u),found=false;
  for(var i=0;i<urows.length;i++){if(String(urows[i][0])===pid&&String(urows[i][1])===gid){s.u.getRange(i+2,4,1,3).setValues([[name,ig,wa]]);found=true;break;}}
  if(!found)throw new Error('Fotógrafo no encontrado.');
  if(d.model){for(var k=0;k<urows.length;k++){if(String(urows[k][0])===pid&&String(urows[k][1])===gid){spWriteModelV242_(s.u,k+2,spModelFromV242_(d.model));break;}}}
  var prows=specialRowsV179_(s.p),blk=prows.map(function(r){return [r[4],r[5],r[6]]}),n=0;
  prows.forEach(function(r,j){if(String(r[1])===gid&&String(r[3])===pid){blk[j]=[name,ig,wa];n++;}});
  if(n)s.p.getRange(2,5,blk.length,3).setValues(blk);
  return {success:true,photos:n,photographer:{id:pid,name:name,instagram:ig,whatsapp:wa}};
}

/* ===== V242 · perfil de modelos, registro sin datos extra, descargas por link directo ===== */
function spEnsureUserColsV242_(sh){
  try{
    spEnsureColsV239_(sh,19);
    var H=['Edad','Altura_cm','Busto_cm','Cintura_cm','Cadera_cm','Localidad','Agencia','Experiencia'],cur=sh.getRange(1,10,1,8).getValues()[0],need=false;
    for(var i=0;i<8;i++){if(!cur[i]){cur[i]=H[i];need=true;}}
    if(need)sh.getRange(1,10,1,8).setValues([cur]);
    try{if(!sh.getRange(1,19).getValue())sh.getRange(1,19).setValue('Sexo');}catch(e2){}
  }catch(e){}
}
function spHeight_(v){var n=Number(String(v==null?'':v).replace(',','.').replace(/[^0-9.]/g,''));if(n>0&&n<3)n=n*100;return (n>=100&&n<=230)?Math.round(n):'';}
function spNum_(v,min,max){var n=Number(String(v==null?'':v).replace(',','.').replace(/[^0-9.]/g,''));if(!(n>=min&&n<=max))return '';return Math.round(n*10)/10;}
function spDateTxtV246_(v){
  if(Object.prototype.toString.call(v)==='[object Date]'){if(isNaN(v.getTime()))return '';var tz=Session.getScriptTimeZone()||'America/Argentina/Buenos_Aires';var hm=Utilities.formatDate(v,tz,'HH:mm');return Utilities.formatDate(v,tz,'dd/MM/yyyy')+(hm==='00:00'?'':' · '+hm+' hs');}
  var t=String(v==null?'':v);var m=t.match(/^[A-Za-z]{3} ([A-Za-z]{3}) (\d{1,2}) (\d{4}) (\d{2}):(\d{2}):\d{2} GMT[+-]\d{4}/);
  if(m){var mo={Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'}[m[1]]||'01';return ('0'+m[2]).slice(-2)+'/'+mo+'/'+m[3]+(m[4]+m[5]==='0000'?'':' · '+m[4]+':'+m[5]+' hs');}
  return t;
}
function spTextCellV246_(rg){try{if(rg&&rg.setNumberFormat)rg.setNumberFormat('@');}catch(e){}return rg;}
function spSex_(v){if(v===undefined||v===null)return null;var t=String(v).trim().toUpperCase();if(t==='MUJER'||t==='M'||t==='F'||t==='FEMENINO')return 'MUJER';if(t==='HOMBRE'||t==='H'||t==='VARON'||t==='VARÓN'||t==='MASCULINO')return 'HOMBRE';return '';}
function spYes_(v){return (v===true||String(v)==='true'||String(v).toUpperCase()==='SI')?'SI':'NO';}
function spModelFromV242_(m){
  m=m||{};
  var exp=String(m.experience||'').toUpperCase();exp=(exp==='SI'||exp==='SÍ'||exp==='TRUE'||exp==='1')?'SI':(exp==='NO'||exp==='FALSE'||exp==='0'?'NO':'');
  return {age:spNum_(m.age,5,99),height:spHeight_(m.height),bust:spNum_(m.bust,40,200),waist:spNum_(m.waist,30,200),hip:spNum_(m.hip,40,200),
    locality:String(m.locality||'').trim().slice(0,60),agency:spAgencyCanonV270_(String(m.agency||'').trim().slice(0,60)),experience:exp,sex:spSex_(m.sex),bio:spBioV264_(m.bio),
    country:String(m.country||'').trim().slice(0,40),province:String(m.province||'').trim().slice(0,60),tutorName:String(m.tutorName||'').trim().slice(0,80),tutorWa:String(m.tutorWa||'').replace(/\D/g,'').slice(0,20)};
}
function spModelObjV242_(u){
  function N(v){return (v===''||v===undefined||v===null)?'':Number(v)}
  return {age:N(u[9]),height:N(u[10]),bust:N(u[11]),waist:N(u[12]),hip:N(u[13]),locality:String(u[14]||''),agency:String(u[15]||''),experience:String(u[16]||''),sex:String(u[18]||''),bio:String(u[20]||''),tomauno:String(u[21]||'').toUpperCase()==='SI',staff:String(u[22]||'').toUpperCase()==='SI',beauty:String(u[23]||'').toUpperCase()==='SI',country:String(u[24]||''),province:String(u[25]||''),tutorName:String(u[26]||''),tutorWa:String(u[27]||'')};
}
function spWriteModelV242_(sh,rowNum,mo){spEnsureUserColsV242_(sh);sh.getRange(rowNum,10,1,8).setValues([[mo.age,mo.height,mo.bust,mo.waist,mo.hip,mo.locality,mo.agency,mo.experience]]);if(mo.sex!==null&&mo.sex!==undefined)sh.getRange(rowNum,19).setValue(mo.sex);spWriteBioV264_(sh,rowNum,mo.bio);if(mo.country!==undefined){spEnsureColsV239_(sh,28);sh.getRange(rowNum,25,1,4).setValues([[mo.country,mo.province,mo.tutorName,mo.tutorWa]]);}}
function registerSpecialPhotographerV242_(d){
  var gid=String(d.galleryId||''),hit=specialGalleryRowV179_(gid);if(!hit)throw new Error('Galería no encontrada.');
  var g=specialObjV191_(hit.r,true),models=g.modelsMode===true,name=(models?spTitleCaseV272_(String(d.name||'').trim()):String(d.name||'').trim()),ig=String(d.instagram||'').trim(),wa=String(d.whatsapp||'').replace(/\D/g,'');
  if(name.length<2)throw new Error('Ingresá tu nombre.');
  var mo=null,legacy=(models&&(d.model===undefined||d.model===null));
  if(models&&!legacy){
    mo=spModelFromV242_(d.model);
    if(mo.age==='')throw new Error('Ingresá tu edad.');
    if(mo.height==='')throw new Error('Ingresá tu altura en centímetros (ej. 172).');
    if(mo.locality.length<2)throw new Error('Ingresá tu localidad.');
    if(mo.agency.length<2)throw new Error('Ingresá tu agencia o elegí “Sin agencia / Freelance”.');
    if(mo.experience==='')throw new Error('Indicá si tenés experiencia como modelo.');
    if(mo.age!==''&&Number(mo.age)<18&&(mo.tutorName.length<2||mo.tutorWa.length<6))throw new Error('Como sos menor de edad, ingresá el nombre y el WhatsApp de tu madre, padre o tutor.');
  }
  var s=ensureSpecialGallerySchemaV184_(),urows=specialRowsV179_(s.u),nn=name.toLowerCase().replace(/\s+/g,' '),row=-1,pid='';
  if(!ig&&!wa){
    for(var i=0;i<urows.length;i++){var u=urows[i];if(String(u[1])!==gid||String(u[7]||'').toUpperCase()==='NO')continue;
      if(!String(u[4]||'').trim()&&!String(u[5]||'').replace(/\D/g,'')&&String(u[3]||'').trim().toLowerCase().replace(/\s+/g,' ')===nn){row=i+2;pid=String(u[0]);break;}}
  }
  var r;
  if(pid)r={success:true,photographer:{id:pid,name:name,instagram:'',whatsapp:''}};
  else{
    d.name=name;r=registerSpecialPhotographerV189_(d);
    if(r&&r.photographer){var u2=specialRowsV179_(s.u);for(var j=0;j<u2.length;j++){if(String(u2[j][0])===String(r.photographer.id)){row=j+2;break;}}}
  }
  if(models&&mo&&row>0)spWriteModelV242_(s.u,row,mo);
  if(models&&mo&&row>0&&spIsTomaV270_(mo.agency)&&spTomaRejectedV274_(s.u,row))spTomaReReviewV275_(s.u,row);
  if(models&&!legacy&&spLast10V243_(wa||(r&&r.photographer&&r.photographer.whatsapp)||(row>0?specialRowsV179_(s.u)[row-2][5]:'')).length<8)throw new Error('Ingresá tu WhatsApp (lo usamos para contactarte y para tus postulaciones a castings).');
  if(row>0&&r&&r.photographer){try{r.photographer.token=spEnsureTokenV243_(s.u,row,specialRowsV179_(s.u)[row-2]);}catch(e){}}
  return r;
}
/* Cuenta descargas hechas con links directos de Drive (una sola llamada, sin transferir fotos). */
function countSpecialDownloadsV242_(d){
  var gid=String(d.galleryId||''),admin=String(d.pin||'')==='3233',hit=specialGalleryAnyRowV189_(gid);if(!hit)throw new Error('Galería no encontrada.');
  if(!admin&&!specialObjV191_(hit.r,false).allowDownload)throw new Error('La descarga no está habilitada en esta galería.');
  var ids=(d.photoIds||[]).slice(0,200).map(String),sh=ensureSpecialGallerySchemaV184_().d,now=new Date(),rows=ids.map(function(i){return [Utilities.getUuid(),gid,i,now,admin?'ADM':'PUBLICO']});
  if(rows.length)sh.getRange(sh.getLastRow()+1,1,rows.length,5).setValues(rows);
  return {success:true,counted:rows.length};
}

/* ============================================================
   V243 · CASTINGS: modelos se postulan, profesionales (con clave propia) eligen
   ============================================================ */
function ensureCastingSheetsV243_(){if(SP_MEMO_&&SP_ENS_.cast)return SP_ENS_.cast;var _r=ensureCastingSheetsV243__raw();if(SP_MEMO_)SP_ENS_.cast=_r;return _r;}
function ensureCastingSheetsV243__raw(){
  var ss=spSS_(),out={};
  [['c','GaleriasEspecialesCastings_Tomauno',['ID','GalleryID','Creado','Titulo','Requisitos','FechaProduccion','Lugar','MapsUrl','GrupoWhatsApp','Estado','ClaveProfesionales','PortadaFileId','InstagramEncargada','SeleccionPublica','VeNombrePro','VeWhatsappPro','EtiquetarSiempre']],
   ['a','GaleriasEspecialesPostulaciones_Tomauno',['ID','CastingID','GalleryID','ModeloID','Fecha','Estado','Numero','Avisada']],
   ['p','GaleriasEspecialesProfesionales_Tomauno',['ID','CastingID','GalleryID','Nombre','Whatsapp','Rol','Token','Fecha','Instagram']],
   ['s','GaleriasEspecialesSelecciones_Tomauno',['ID','CastingID','ProfesionalID','ModeloID','Fecha','Estado','Nota']]].forEach(function(d){
    var sh=ss.getSheetByName(d[1]);if(!sh){sh=ss.insertSheet(d[1]);sh.getRange(1,1,1,d[2].length).setValues([d[2]]);sh.setFrozenRows(1);}
    else if(d[0]==='c'&&sh.getLastColumn()<17){spEnsureColsV239_(sh,17);sh.getRange(1,12,1,6).setValues([['PortadaFileId','InstagramEncargada','SeleccionPublica','VeNombrePro','VeWhatsappPro','EtiquetarSiempre']]);}
    else if(d[0]==='p'&&sh.getLastColumn()<9){spEnsureColsV239_(sh,9);sh.getRange(1,9).setValue('Instagram');}
    else if(d[0]==='a'&&sh.getLastColumn()<8){spEnsureColsV239_(sh,8);sh.getRange(1,7,1,2).setValues([['Numero','Avisada']]);}
    out[d[0]]=sh;
  });
  return out;
}
function spDigitsV243_(v){return String(v||'').replace(/\D/g,'');}
function spLast10V243_(v){var d=spDigitsV243_(v);return d.length>10?d.slice(-10):d;}
function spCastObjV243_(r,admin){
  var place=String(r[6]||''),url=String(r[7]||'').trim();
  var o={id:String(r[0]),galleryId:String(r[1]),created:r[2],title:String(r[3]||''),requirements:String(r[4]||''),date:spDateTxtV246_(r[5]),place:place,
    mapsUrl:url||(place?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place):''),status:String(r[9]||'ACTIVO').toUpperCase()==='CERRADO'?'CERRADO':'ACTIVO'};
  o.outcome=String(r[18]||'');o.publicSelection=String(r[13]||'').toUpperCase()==='SI';o.instagram=String(r[12]||'');o.tagAlways=String(r[16]||'');o.aud=String(r[17]||'');o.coverUrl=r[11]?specialImageUrlV179_(String(r[11])).replace(/sz=w\d+/,'sz=w900'):'';
  if(admin){o.reviewKey=String(r[19]||'');o.group=String(r[8]||'');o.key=String(r[10]||'');o.showProName=String(r[14]||'').toUpperCase()==='SI';o.showProWa=String(r[15]||'').toUpperCase()==='SI';}
  return o;
}
/* V245 · número fijo por postulada: correlativo por casting, no se reutiliza */
function spAssignNumbersV245_(S,cid){
  var rows=specialRowsV179_(S.a),max=0,miss=[];
  rows.forEach(function(a,i){if(String(a[1])!==String(cid))return;var n=Number(a[6]);if(n>0){if(n>max)max=n;}else miss.push(i+2);});
  miss.forEach(function(rw){max++;S.a.getRange(rw,7).setValue(max);});
  return max;
}
function spNextNumberV245_(S,cid){return spAssignNumbersV245_(S,cid)+1;}
function spChosenByV245_(cid,pid,srows,prows,cr){
  var showName=String(cr[14]||'').toUpperCase()==='SI',showWa=String(cr[15]||'').toUpperCase()==='SI',out=[],seen={};
  if(!showName&&!showWa)return out;
  srows.forEach(function(x){
    if(String(x[1])!==cid||String(x[3])!==pid||String(x[5])!=='ACTIVA'||String(x[2])==='ADM'||seen[String(x[2])])return;
    seen[String(x[2])]=1;
    for(var i=0;i<prows.length;i++){var p=prows[i];if(String(p[0])!==String(x[2]))continue;
      var o={};if(showName){o.name=String(p[3]||'');o.role=String(p[5]||'');}if(showWa)o.whatsapp=String(p[4]||'');out.push(o);break;}
  });
  return out;
}
function spDriveCheckV255_(p){
  if(String(p.pin||'')!=='3233')throw new Error('PIN inválido');
  var hit=specialGalleryAnyRowV189_(String(p.id||''));if(!hit)throw new Error('Galería no encontrada.');
  var g=specialObjV191_(hit.r,true),fid=String(g.folderId||''),adv=(typeof Drive!=='undefined'&&Drive&&Drive.Files&&typeof Drive.Files.list==='function');
  var out={success:true,serverVersion:SP_SERVER_VERSION_,advancedService:adv,folderId:fid};
  var cache=CacheService.getScriptCache(),cl=null,clFid=fid;try{cl=cacheGetBigV238_(cache,'spflL_'+fid)||cacheGetBigV238_(cache,'spfl_'+fid);if(!(cl&&cl.length)&&g.externalDriveFolderId){var _x=String(g.externalDriveFolderId);cl=cacheGetBigV238_(cache,'spflL_'+_x)||cacheGetBigV238_(cache,'spfl_'+_x);clFid=_x;}}catch(e0){}
  out.cachedList=!!(cl&&cl.length);out.cachedPhotos=cl?cl.length:0;out.cachedHasCaptureDates=!!(cl&&cl.some(function(f){return f.k>0;}));
  if(!adv){out.ok=false;out.message='La API avanzada de Drive NO está activada: se usa el método por pasos (más lento y sin fecha de toma).';}
  else{
    var t0=Date.now(),list=null;
    if(cl&&cl.length&&out.cachedHasCaptureDates){list=cl;fid=clFid;if(clFid!==String(g.folderId||''))out.usedExternal=true;out.fromSaved=true;}else list=spDriveFastListV254_(fid);
    if(!out.fromSaved&&(!list||!list.length)&&g.externalDriveFolderId){var l2=spDriveFastListV254_(String(g.externalDriveFolderId));if(l2&&l2.length){list=l2;fid=String(g.externalDriveFolderId);out.usedExternal=true;}}
    out.ms=Date.now()-t0;
    try{var rawr=Drive.Files.list({q:"'"+fid+"' in parents and trashed=false and mimeType contains 'image/'",pageSize:2,fields:'files(id,name,mimeType,size,createdTime,imageMediaMetadata)'});out.raw=JSON.stringify((rawr.files||rawr.items||[]).map(function(f){return {n:f.name,size:f.size,meta:f.imageMediaMetadata||null};})).slice(0,500);}catch(eR){out.raw='error: '+String(eR.message||eR).slice(0,150);}
    if(!list){out.ok=false;out.message='La API avanzada está activada pero falló: se usa el método por pasos.';}
    else{
      out.ok=true;out.photos=list.length;out.withCaptureDate=list.filter(function(f){return f.k>0;}).length;
      var sm=list.filter(function(f){return f.k>0;}).sort(function(a,c){return a.k-c.k;}).slice(0,3).map(function(f){return {name:f.name,taken:new Date(f.k).toISOString().replace('T',' ').slice(0,19)};});
      out.sample=sm;
      out.message='La API avanzada funciona: '+list.length+(out.fromSaved?' fotos (lista guardada, sin releer Drive; ':' fotos leídas en '+out.ms+' ms (')+out.withCaptureDate+' con fecha y hora de toma).';
    }
  }
  try{var t1=Date.now();getSpecialGalleryByIdV191_(String(g.id),'',String(p.pin));out.msGalleryInfo=Date.now()-t1;}catch(e1){out.galleryInfoError=String(e1.message||e1);}
  try{var t2=Date.now(),pg=getSpecialGalleryPhotosV239_(String(g.id),'',String(p.pin),'','','');out.msBuildPage=Date.now()-t2;out.pageIndexing=!!pg.indexing;out.pagePhotos=(pg.photos||[]).length;}catch(e2){out.buildError=String(e2.message||e2);}
  return out;
}
function getCastingPreviewV247_(p){
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,String(p.id||''));if(!cr)return {success:false,msg:'Casting no encontrado.'};
  var gid=String(cr.r[1]),hit=specialGalleryAnyRowV189_(gid);if(!hit)return {success:false,msg:'Galería no disponible.'};
  var g=specialObjV191_(hit.r,false);if(!g.visible)return {success:false,msg:'Galería no disponible.'};
  var o=spCastObjV243_(cr.r,false);
  return {success:true,id:o.id,galleryId:gid,galleryName:String(g.name||''),title:o.title,date:o.date,place:o.place,status:o.status,coverUrl:o.coverUrl,requirements:String(o.requirements||'').slice(0,300)};
}
function getCastingCoverV246_(d){
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,String(d.castingId||''));if(!cr)throw new Error('Casting no encontrado.');
  var fid=String(cr.r[11]||'');if(!fid)throw new Error('Este casting no tiene portada.');
  var f=DriveApp.getFileById(fid),blob=f.getBlob();
  return {success:true,imageData:'data:'+String(blob.getContentType()||'image/jpeg')+';base64,'+Utilities.base64Encode(blob.getBytes())};
}
function markCastingNotifiedV245_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureCastingSheetsV243_(),rows=specialRowsV179_(S.a),pid=String(d.modelPid||''),n=0,on=(d.notified===true||String(d.notified)==='true');
  for(var i=0;i<rows.length;i++){if(String(rows[i][1])===String(d.castingId)&&String(rows[i][3])===pid){S.a.getRange(i+2,8).setValue(on?new Date():'');n++;}}
  if(!n)throw new Error('Esa modelo no está en este casting.');
  return {success:true,notified:on};
}
function spCastRowV243_(S,id){var rows=specialRowsV179_(S.c);for(var i=0;i<rows.length;i++){if(String(rows[i][0])===String(id))return {row:i+2,r:rows[i]};}return null;}
function spCastByKeyV243_(gid,key){
  key=String(key||'').trim();if(!key||key.length<3)return null;
  try{var S=ensureCastingSheetsV243_(),rows=specialRowsV179_(S.c);for(var i=0;i<rows.length;i++){if(String(rows[i][1])===String(gid)&&String(rows[i][10]||'').trim()===key)return rows[i];}}catch(e){}
  return null;
}
/* contraseña de galería = la de la galería o la clave de profesionales de algún casting suyo */
function spPassOkV243_(hit,password){
  var p=String(password||'');if(p===String(hit.r[8]||''))return true;
  return !!spCastByKeyV243_(String(hit.r[0]),p);
}
function spUsersMapV243_(gid){var m={};specialRowsV179_(ensureSpecialGallerySchemaV184_().u).forEach(function(u,i){if(String(u[1])===String(gid))m[String(u[0])]={row:i+2,u:u};});return m;}
function spModelAuthV243_(gid,pid,token){
  if(!pid||!token)return false;var m=spUsersMapV243_(gid)[String(pid)];
  return !!(m&&String(m.u[17]||'')&&String(m.u[17])===String(token));
}
function spEnsureTokenV243_(sh,rowNum,u){
  var t=String(u[17]||'');if(t)return t;t=Utilities.getUuid().replace(/-/g,'');spEnsureColsV239_(sh,18);
  try{if(!sh.getRange(1,18).getValue())sh.getRange(1,18).setValue('TokenModelo');}catch(e){}
  sh.getRange(rowNum,18).setValue(t);return t;
}
function spModelStateV243_(cid,pid,arows,srows,cast){
  var app=null;arows.forEach(function(a){if(String(a[1])===cid&&String(a[3])===pid)app=a;});
  if(!app)return 'SIN_POSTULAR';if(String(app[5])==='BAJA')return 'BAJA';
  var sel=srows.some(function(x){return String(x[1])===cid&&String(x[3])===pid&&String(x[5])==='ACTIVA';});
  if(sel)return 'SELECCIONADA';return cast.status==='CERRADO'?'NO_SELECCIONADA':'POSTULADA';
}
function spSelStatsV243_(cid,srows){
  var by={};srows.forEach(function(x){if(String(x[1])!==cid||String(x[5])!=='ACTIVA')return;var m=String(x[3]);(by[m]=by[m]||{}) [String(x[2])]=1;});
  var models=Object.keys(by),doubles=models.filter(function(m){return Object.keys(by[m]).length>1;}).length;
  return {by:by,selected:models.length,doubles:doubles};
}
/* LISTA para modelos / profesionales / admin */
function getSpecialCastingsV243_(q){
  var gid=String(q.id||''),admin=String(q.pin||'')==='3233',S=ensureCastingSheetsV243_();
  var crows=specialRowsV179_(S.c).filter(function(r){return String(r[1])===gid;}),arows=specialRowsV179_(S.a),srows=specialRowsV179_(S.s),prows=specialRowsV179_(S.p);
  var pid=String(q.pid||''),me=(pid&&spModelAuthV243_(gid,pid,String(q.token||'')))?pid:'',castKey=String(q.castKey||'').trim(),out=[];
  crows.forEach(function(r){
    var o=spCastObjV243_(r,admin),cid=o.id,isPro=!!castKey&&castKey===String(r[10]||'').trim();
    var mineApp=null;if(me)arows.forEach(function(a){if(String(a[1])===cid&&String(a[3])===me)mineApp=a;});
    if(!admin&&!isPro&&o.aud&&me&&!mineApp&&!spEligV276_(gid,me,o.aud))return;
    if(!admin&&!isPro&&o.status==='CERRADO'&&!(mineApp&&String(mineApp[5])==='POSTULADA'))return;
    if(isPro){o.group=String(r[8]||'');o.isPro=true;}
    o.applicants=arows.filter(function(a){return String(a[1])===cid&&String(a[5])==='POSTULADA';}).length;
    if(admin){var st=spSelStatsV243_(cid,srows);o.pros=prows.filter(function(p){return String(p[1])===cid;}).length;o.selected=st.selected;o.doubles=st.doubles;o.pendingReplace=srows.filter(function(x){return String(x[1])===cid&&String(x[5])==='BAJA_MODELO';}).length;}
    if(me)o.me=spModelStateV243_(cid,me,arows,srows,o);
    if(me&&o.me==='SELECCIONADA')o.chosenBy=spChosenByV245_(cid,me,srows,prows,r);
    if(!admin&&o.publicSelection&&(me||isPro)&&(isPro||!spIsPrivMV263_(gid))){var _st=spSelStatsV243_(cid,srows),_us=spUsersMapV243_(gid);o.selectedModels=Object.keys(_st.by).map(function(k){var u=_us[k];return u?{pid:k,name:String(u.u[3]||''),instagram:String(u.u[4]||'')}:null;}).filter(Boolean);}
    out.push(o);
  });
  if(!admin&&castKey){var _only=out.filter(function(x){return x.isPro;});if(_only.length)out=_only;}
  out.sort(function(a,b){return (a.status==='ACTIVO'?0:1)-(b.status==='ACTIVO'?0:1);});
  return {success:true,castings:out};
}
/* VISTA DEL PROFESIONAL: modelos postuladas + qué eligió cada uno */
function spProAuthV243_(S,cid,token){
  if(!token)return null;var rows=specialRowsV179_(S.p);
  for(var i=0;i<rows.length;i++){if(String(rows[i][1])===String(cid)&&String(rows[i][6])===String(token))return rows[i];}return null;
}
function getCastingProViewV243_(q){
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,q.castingId);if(!cr)throw new Error('Casting no encontrado.');
  var r=cr.r,cid=String(r[0]),gid=String(r[1]),keyOk=String(q.castKey||'').trim()&&String(q.castKey).trim()===String(r[10]||'').trim(),pro=spProAuthV243_(S,cid,String(q.proToken||''));
  if(!keyOk&&!pro)throw new Error('Clave de profesional incorrecta.');
  var cast=spCastObjV243_(r,false);cast.group=String(r[8]||'');
  spAssignNumbersV245_(S,cid);var arows=specialRowsV179_(S.a),srows=specialRowsV179_(S.s),users=spUsersMapV243_(gid),proId=pro?String(pro[0]):'',st=spSelStatsV243_(cid,srows),models=[];
  arows.forEach(function(a){
    if(String(a[1])!==cid||String(a[5])!=='POSTULADA')return;var pid=String(a[3]),u=users[pid];if(!u)return;
    var by=st.by[pid]||{},mine=!!(proId&&by[proId]),others=Object.keys(by).filter(function(k){return k!==proId;}).length;
    models.push({pid:pid,name:String(u.u[3]||''),instagram:String(u.u[4]||''),model:spModelObjV242_(u.u),mine:mine,others:others,number:Number(a[6])||''});
  });
  var pend=[];srows.forEach(function(x){if(String(x[1])===cid&&String(x[2])===proId&&String(x[5])==='BAJA_MODELO'){var u=users[String(x[3])];pend.push({pid:String(x[3]),name:u?String(u.u[3]||''):''});}});
  return {success:true,casting:cast,models:models,pendingReplace:pend,proId:proId};
}
/* PANEL COMPLETO DEL ADMINISTRADOR */
/* V258d · el panel del casting se guarda por sello: si nada cambió, no se relee ninguna hoja. */
function spCastingPanelCachedV258d_(q){
  if(String(q.pin||'')!=='3233')throw new Error('PIN inválido');
  var c=CacheService.getScriptCache(),k='spcp_'+String(q.castingId||'')+'_'+spStampGet_(),hit=null;
  try{hit=cacheGetBigV238_(c,k);}catch(e){}
  if(hit)return hit;
  var r=getCastingPanelV243_(q);
  try{cachePutBigV238_(c,k,r,600);}catch(e){}
  return r;
}
function getCastingPanelV243_(q){
  if(String(q.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,q.castingId);if(!cr)throw new Error('Casting no encontrado.');
  spAssignNumbersV245_(S,String(cr.r[0]));var r=cr.r,cid=String(r[0]),gid=String(r[1]),cast=spCastObjV243_(r,true),users=spUsersMapV243_(gid);
  var arows=specialRowsV179_(S.a).filter(function(a){return String(a[1])===cid;}),srows=specialRowsV179_(S.s).filter(function(x){return String(x[1])===cid;}),prows=specialRowsV179_(S.p).filter(function(p){return String(p[1])===cid;});
  var proName={ADM:'Administrador'},proRole={},proWa={};prows.forEach(function(p){proName[String(p[0])]=String(p[3]);proRole[String(p[0])]=String(p[5]||'');proWa[String(p[0])]=String(p[4]||'');});
  var st=spSelStatsV243_(cid,srows),applicants=[],pros=[],selections=[],pend=[];
  var _mu=spMsgUnreadByPidV260_(gid);
  arows.forEach(function(a){
    var pid=String(a[3]),u=users[pid];if(!u)return;var by=Object.keys(st.by[pid]||{});
    applicants.push({pid:pid,name:String(u.u[3]||''),instagram:String(u.u[4]||''),whatsapp:String(u.u[5]||''),model:spModelObjV242_(u.u),date:a[4],state:String(a[5])==='BAJA'?'BAJA':'POSTULADA',selectedBy:by.map(function(k){return proName[k]||k;}),selectedByIds:by,double:by.length>1,number:Number(a[6])||'',notified:!!a[7],sex:String(u.u[18]||''),note:String(u.u[19]||''),unread:(_mu[pid]||0)});
  });
  prows.forEach(function(p){
    var picks=[];srows.forEach(function(x){if(String(x[2])===String(p[0])&&String(x[5])==='ACTIVA'){var u=users[String(x[3])];picks.push({pid:String(x[3]),name:u?String(u.u[3]||''):''});}});
    pros.push({id:String(p[0]),name:String(p[3]),whatsapp:String(p[4]),role:String(p[5]),date:p[7],instagram:String(p[8]||''),picks:picks});
  });
  Object.keys(st.by).forEach(function(pid){var u=users[pid];var by=Object.keys(st.by[pid]);selections.push({pid:pid,name:u?String(u.u[3]||''):'',instagram:u?String(u.u[4]||''):'',whatsapp:u?String(u.u[5]||''):'',pros:by.map(function(k){return {id:k,name:proName[k]||k,role:proRole[k]||'',whatsapp:proWa[k]||''};}),double:by.length>1});});
  srows.forEach(function(x){if(String(x[5])==='BAJA_MODELO'){var u=users[String(x[3])];pend.push({selId:String(x[0]),pro:proName[String(x[2])]||String(x[2]),proId:String(x[2]),pid:String(x[3]),model:u?String(u.u[3]||''):''});}});
  var _wm=spWorksMapV269_();
  applicants.forEach(function(a){a.works=spWorksOfV269_(_wm,a.whatsapp,cid);});
  selections.forEach(function(a){a.works=spWorksOfV269_(_wm,a.whatsapp,cid);});
  return {success:true,casting:cast,applicants:applicants,pros:pros,selections:selections,pendingReplace:pend,doubles:st.doubles};
}
/* ADMIN: crear / editar / cerrar / eliminar */
function saveSpecialCastingV243_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureCastingSheetsV243_(),gid=String(d.galleryId||''),hit=specialGalleryRowV179_(gid);if(!hit)throw new Error('Galería no encontrada.');
  spEnsureColsV239_(S.c,18);var title=String(d.title||'').trim(),key=String(d.key||'').trim();
  if(title.length<3)throw new Error('Escribí el nombre del casting.');
  if(key.length<4)throw new Error('La clave para profesionales debe tener al menos 4 caracteres.');
  if(key===String(hit.r[8]||''))throw new Error('La clave de profesionales no puede ser igual a la contraseña de la galería.');
  var rows=specialRowsV179_(S.c);
  for(var i=0;i<rows.length;i++){if(String(rows[i][1])===gid&&String(rows[i][10]||'').trim()===key&&String(rows[i][0])!==String(d.id||''))throw new Error('Esa clave ya la usa otro casting de esta galería. Elegí una distinta.');}
  var vals=[title,String(d.requirements||'').trim().slice(0,2000),String(d.date||'').trim().slice(0,80),String(d.place||'').trim().slice(0,160),String(d.mapsUrl||'').trim().slice(0,400),String(d.group||'').trim().slice(0,300)],ig=String(d.instagram||'').trim().replace(/^@/,'').slice(0,60);
  if(d.id){
    var cr=spCastRowV243_(S,d.id);if(!cr)throw new Error('Casting no encontrado.');
    spTextCellV246_(S.c.getRange(cr.row,6));S.c.getRange(cr.row,4,1,5).setValues([vals.slice(0,5)]);S.c.getRange(cr.row,9,1,1).setValue(vals[5]);S.c.getRange(cr.row,11).setValue(key);S.c.getRange(cr.row,17).setValue(spTagAlwaysV266_(d.tagAlways));S.c.getRange(cr.row,18).setValue(spAudV276_(d.aud));S.c.getRange(cr.row,13,1,2).setValues([[ig,d.publicSelection===true||String(d.publicSelection)==='true'?'SI':'NO']]);S.c.getRange(cr.row,15,1,2).setValues([[spYes_(d.showProName),spYes_(d.showProWa)]]);
    if(d.coverData){var nf=spSaveCastingCoverV244_(hit,String(d.id),d.coverData);spTrashFileV244_(cr.r[11]);S.c.getRange(cr.row,12).setValue(nf);}
    else if(d.removeCover){spTrashFileV244_(cr.r[11]);S.c.getRange(cr.row,12).setValue('');}
    return {success:true,id:String(d.id)};
  }
  var id='ct'+Utilities.getUuid().replace(/-/g,'').slice(0,10);
  var cf='';if(d.coverData)cf=spSaveCastingCoverV244_(hit,id,d.coverData);
  S.c.appendRow([id,gid,new Date(),vals[0],vals[1],vals[2],vals[3],vals[4],vals[5],'ACTIVO',key,cf,ig,(d.publicSelection===true||String(d.publicSelection)==='true')?'SI':'NO',spYes_(d.showProName),spYes_(d.showProWa),spTagAlwaysV266_(d.tagAlways),spAudV276_(d.aud)]);try{var _lr=S.c.getLastRow();spTextCellV246_(S.c.getRange(_lr,6)).setValue(vals[2]);}catch(e){}
  return {success:true,id:id};
}
function spSaveCastingCoverV244_(hit,castId,dataUrl){
  var m=String(dataUrl||'').match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);if(!m)throw new Error('La imagen de portada no es válida.');
  var bytes=Utilities.base64Decode(m[2]);if(bytes.length>6*1024*1024)throw new Error('La imagen de portada pesa demasiado (máximo 6 MB).');
  var ext=m[1]==='image/png'?'png':(m[1]==='image/webp'?'webp':'jpg'),blob=Utilities.newBlob(bytes,m[1],'casting_'+castId+'.'+ext),parent=DriveApp.getFolderById(String(hit.r[4])),sub=null,it=parent.getFoldersByName('_castings');
  if(it.hasNext())sub=it.next();else sub=parent.createFolder('_castings');
  var f=sub.createFile(blob);try{f.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);}catch(e){}
  return f.getId();
}
function spTrashFileV244_(id){try{if(id)DriveApp.getFileById(String(id)).setTrashed(true);}catch(e){}}
function setSpecialCastingStatusV243_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,d.id);if(!cr)throw new Error('Casting no encontrado.');
  var st=String(d.status||'').toUpperCase()==='CERRADO'?'CERRADO':'ACTIVO';S.c.getRange(cr.row,10).setValue(st);if(st==='ACTIVO'){try{if(S.c.getMaxColumns()>=19)S.c.getRange(cr.row,19).setValue('');}catch(e){}}return {success:true,status:st};
}
function spFilterRowsV243_(sh,keep){
  var n=Math.max(0,sh.getLastRow()-1),w=Math.max(1,sh.getLastColumn());if(!n)return 0;
  var rows=sh.getRange(2,1,n,w).getValues(),k=rows.filter(keep);
  if(k.length!==rows.length){sh.getRange(2,1,n,w).clearContent();if(k.length)sh.getRange(2,1,k.length,w).setValues(k);}
  return rows.length-k.length;
}
function deleteSpecialCastingV243_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureCastingSheetsV243_(),id=String(d.id||''),n=0,cr0=spCastRowV243_(S,id);if(cr0)spTrashFileV244_(cr0.r[11]);
  n+=spFilterRowsV243_(S.c,function(r){return String(r[0])!==id;});
  [S.a,S.p,S.s].forEach(function(sh){n+=spFilterRowsV243_(sh,function(r){return String(r[1])!==id;});});
  return {success:true,removed:n};
}
function spPurgeCastingsForGalleryV243_(gid){
  try{
    var S=ensureCastingSheetsV243_(),ids={};specialRowsV179_(S.c).forEach(function(r){if(String(r[1])===String(gid))ids[String(r[0])]=1;});
    if(!Object.keys(ids).length)return;
    specialRowsV179_(S.c).forEach(function(r){if(String(r[1])===String(gid))spTrashFileV244_(r[11]);});
    spFilterRowsV243_(S.c,function(r){return String(r[1])!==String(gid);});
    [S.a,S.p,S.s].forEach(function(sh){spFilterRowsV243_(sh,function(r){return !ids[String(r[1])];});});
  }catch(e){}
}
/* MODELO: identificarse, postularse, darse de baja */
function identifyModelV243_(d){
  var gid=String(d.galleryId||''),w=spLast10V243_(d.whatsapp);if(w.length<8)throw new Error('Escribí tu WhatsApp (el mismo que usaste al subir tus fotos).');
  var sh=ensureSpecialGallerySchemaV184_().u,rows=specialRowsV179_(sh);
  for(var i=0;i<rows.length;i++){var u=rows[i];if(String(u[1])!==gid||String(u[7]||'').toUpperCase()==='NO')continue;
    if(spLast10V243_(u[5])===w){var t=spEnsureTokenV243_(sh,i+2,u);return {success:true,pid:String(u[0]),token:t,name:String(u[3]||''),instagram:String(u[4]||''),whatsapp:String(u[5]||''),model:spModelObjV242_(u)};}}
  throw new Error('No encontramos ese WhatsApp entre las modelos de esta galería. Primero subí tus datos y fotos con “SUBIR MIS FOTOS”.');
}
/* V259 · modelo ya registrada que vuelve desde el mismo celular: se le devuelven sus datos para no pedirlos de nuevo. */
function myModelDataV259_(d){
  var gid=String(d.galleryId||''),pid=String(d.pid||'');
  if(!spModelAuthV243_(gid,pid,String(d.token||'')))throw new Error('No pudimos reconocerte. Escribí tu WhatsApp para buscarte.');
  var u=spUsersMapV243_(gid)[pid].u;
  return {success:true,pid:pid,name:String(u[3]||''),instagram:String(u[4]||''),whatsapp:String(u[5]||''),model:spModelObjV242_(u)};
}
function applyToCastingV243_(d){
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,d.castingId);if(!cr)throw new Error('Casting no encontrado.');
  var gid=String(cr.r[1]),pid=String(d.pid||'');
  if(!spModelAuthV243_(gid,pid,String(d.token||'')))throw new Error('No pudimos reconocerte. Volvé a identificarte con tu WhatsApp.');
  if(String(cr.r[9]||'ACTIVO').toUpperCase()==='CERRADO')throw new Error('Este casting ya está cerrado.');
  if(String(cr.r[17]||'')&&!spEligV276_(gid,pid,String(cr.r[17])))throw new Error('Este casting es solo para modelos que Tomauno seleccionó para este tipo de proyecto.');
  var arows=specialRowsV179_(S.a);
  for(var i=0;i<arows.length;i++){var a=arows[i];if(String(a[1])===String(d.castingId)&&String(a[3])===pid){S.a.getRange(i+2,5,1,2).setValues([[new Date(),'POSTULADA']]);return {success:true,state:'POSTULADA'};}}
  var _nn=spNextNumberV245_(S,String(d.castingId));S.a.appendRow([Utilities.getUuid(),String(d.castingId),gid,pid,new Date(),'POSTULADA',_nn,'']);return {success:true,state:'POSTULADA',number:_nn};
}
function withdrawFromCastingV243_(d){
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,d.castingId);if(!cr)throw new Error('Casting no encontrado.');
  var gid=String(cr.r[1]),admin=String(d.pin||'')==='3233',pid=String(d.pid||d.modelPid||'');
  if(!admin&&!spModelAuthV243_(gid,pid,String(d.token||'')))throw new Error('No pudimos reconocerte.');
  var arows=specialRowsV179_(S.a),found=false;
  for(var i=0;i<arows.length;i++){var a=arows[i];if(String(a[1])===String(d.castingId)&&String(a[3])===pid){S.a.getRange(i+2,6).setValue('BAJA');found=true;}}
  if(!found)throw new Error('Esa modelo no está postulada.');
  var srows=specialRowsV179_(S.s);srows.forEach(function(x,j){if(String(x[1])===String(d.castingId)&&String(x[3])===pid&&String(x[5])==='ACTIVA')S.s.getRange(j+2,6).setValue('BAJA_MODELO');});
  return {success:true,state:'BAJA'};
}
/* PROFESIONAL: registrarse con la clave del casting y elegir modelos */
function registerCastingProV243_(d){
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,d.castingId);if(!cr)throw new Error('Casting no encontrado.');
  if(String(d.key||'').trim()!==String(cr.r[10]||'').trim())throw new Error('Clave de profesional incorrecta.');
  var name=String(d.name||'').trim(),w=spLast10V243_(d.whatsapp),role=String(d.role||'').trim().slice(0,40);
  if(name.length<2)throw new Error('Escribí tu nombre.');if(w.length<8)throw new Error('Escribí tu WhatsApp (lo usamos para coordinar el proyecto).');
  var rows=specialRowsV179_(S.p),ig=spIgListV266_(d.instagram);
  if(!ig){for(var k=rows.length-1;k>=0;k--){if(spLast10V243_(rows[k][4])===w&&String(rows[k][8]||'').trim()){ig=String(rows[k][8]).trim();break;}}}
  for(var i=0;i<rows.length;i++){if(String(rows[i][1])===String(d.castingId)&&spLast10V243_(rows[i][4])===w){S.p.getRange(i+2,4,1,3).setValues([[name,String(d.whatsapp||'').trim(),role||String(rows[i][5]||'')]]);if(ig)S.p.getRange(i+2,9).setValue(ig);return {success:true,pro:{id:String(rows[i][0]),token:String(rows[i][6]),name:name}};}}
  var id='pr'+Utilities.getUuid().replace(/-/g,'').slice(0,10),tok=Utilities.getUuid().replace(/-/g,'');
  S.p.appendRow([id,String(d.castingId),String(cr.r[1]),name,String(d.whatsapp||'').trim(),role,tok,new Date(),ig]);
  return {success:true,pro:{id:id,token:tok,name:name}};
}
function selectCastingModelV243_(d){
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,d.castingId);if(!cr)throw new Error('Casting no encontrado.');
  var admin=String(d.pin||'')==='3233',cid=String(d.castingId),proId='ADM',proName='Administrador';
  if(!admin){var pro=spProAuthV243_(S,cid,String(d.proToken||''));if(!pro)throw new Error('No pudimos reconocerte como profesional. Volvé a entrar con tu clave.');proId=String(pro[0]);proName=String(pro[3]);}
  if(!admin&&String(cr.r[9]||'ACTIVO').toUpperCase()==='CERRADO')throw new Error('Este casting ya está cerrado: no se pueden hacer cambios.');
  var _asg=false;
  if(admin&&String(d.asPro||'')){var tp=null;specialRowsV179_(S.p).forEach(function(p){if(String(p[0])===String(d.asPro)&&String(p[1])===cid)tp=p;});if(!tp)throw new Error('Ese profesional ya no está en este casting.');proId=String(tp[0]);proName=String(tp[3]);_asg=true;}
  var pid=String(d.modelPid||''),arows=specialRowsV179_(S.a),ok=false;
  arows.forEach(function(a){if(String(a[1])===cid&&String(a[3])===pid&&String(a[5])==='POSTULADA')ok=true;});
  if(!ok)throw new Error('Esa modelo no está postulada (o se dio de baja).');
  var srows=specialRowsV179_(S.s),others={},mine=false;
  srows.forEach(function(x){if(String(x[1])===cid&&String(x[3])===pid&&String(x[5])==='ACTIVA'){if(String(x[2])===proId)mine=true;else others[String(x[2])]=1;}});
  var moved=0;
  function _mv(){if(!_asg||!String(d.moveFrom||''))return;var mf={};String(d.moveFrom).split(',').forEach(function(k){k=k.trim();if(k&&k!==proId)mf[k]=1;});srows.forEach(function(x,j){if(String(x[1])===cid&&String(x[3])===pid&&String(x[5])==='ACTIVA'&&mf[String(x[2])]){S.s.getRange(j+2,6).setValue('QUITADA');moved++;}});}
  if(mine){_mv();return {success:true,already:true,moved:moved};}
  var no=Object.keys(others).length;
  if(no>0&&!(d.force===true||String(d.force)==='true')){
    var res={success:true,needsConfirm:true,others:no};
    if(admin){var pn={};specialRowsV179_(S.p).forEach(function(p){pn[String(p[0])]=String(p[3]);});res.names=Object.keys(others).map(function(k){return pn[k]||k;});}
    return res;
  }
  S.s.appendRow([Utilities.getUuid(),cid,proId,pid,new Date(),'ACTIVA',_asg?'ASIGNADA POR ADM':'']);
  _mv();
  /* si este profesional tenía una modelo dada de baja pendiente de reemplazo, esta elección la reemplaza */
  for(var j=0;j<srows.length;j++){var x=srows[j];if(String(x[1])===cid&&String(x[2])===proId&&String(x[5])==='BAJA_MODELO'){S.s.getRange(j+2,6).setValue('REEMPLAZADA');break;}}
  return {success:true,double:no>0&&!moved,others:no,moved:moved,assigned:_asg};
}
function unselectCastingModelV243_(d){
  var S=ensureCastingSheetsV243_(),cid=String(d.castingId),admin=String(d.pin||'')==='3233',proId='ADM';
  var cr=spCastRowV243_(S,cid);if(!cr)throw new Error('Casting no encontrado.');
  if(!admin){var pro=spProAuthV243_(S,cid,String(d.proToken||''));if(!pro)throw new Error('No pudimos reconocerte como profesional.');proId=String(pro[0]);if(String(cr.r[9]||'ACTIVO').toUpperCase()==='CERRADO')throw new Error('Este casting ya está cerrado.');}
  var srows=specialRowsV179_(S.s),n=0,pid=String(d.modelPid||'');
  var _all=admin&&(d.all===true||String(d.all)==='true');
  srows.forEach(function(x,j){if(String(x[1])===cid&&String(x[3])===pid&&String(x[5])==='ACTIVA'&&(_all||(admin&&d.asPro?String(x[2])===String(d.asPro):String(x[2])===proId))){S.s.getRange(j+2,6).setValue('QUITADA');n++;}});
  if(_all&&n){specialRowsV179_(S.a).forEach(function(a,k){if(String(a[1])===cid&&String(a[3])===pid)S.a.getRange(k+2,8).setValue('');});}
  return {success:true,removed:n};
}
/* V257 · el administrador da de baja a un profesional: sus elegidas pasan al Administrador y desaparece de listas y PDF */
function removeCastingProV257_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureCastingSheetsV243_(),cid=String(d.castingId||''),prid=String(d.proId||''),rows=specialRowsV179_(S.p),idx=-1;
  for(var i=0;i<rows.length;i++){if(String(rows[i][0])===prid&&String(rows[i][1])===cid){idx=i;break;}}
  if(idx<0)throw new Error('Ese profesional ya no está en este casting.');
  var srows=specialRowsV179_(S.s),had={},n=0,kept=0;
  srows.forEach(function(x){if(String(x[1])===cid&&String(x[2])==='ADM'&&String(x[5])==='ACTIVA')had[String(x[3])]=1;});
  srows.forEach(function(x,j){
    if(String(x[1])!==cid||String(x[2])!==prid)return;
    var st=String(x[5]);
    if(st==='ACTIVA'){if(had[String(x[3])]){S.s.getRange(j+2,6).setValue('QUITADA');}else{S.s.getRange(j+2,3).setValue('ADM');had[String(x[3])]=1;kept++;}n++;}
    else if(st==='BAJA_MODELO'){S.s.getRange(j+2,6).setValue('QUITADA');}
  });
  S.p.deleteRow(idx+2);
  return {success:true,picks:n,kept:kept};
}
/* novedades de casting para el aviso del administrador */
function spCastEventsV243_(){
  var out={};
  try{
    var S=ensureCastingSheetsV243_(),cg={},cn={};specialRowsV179_(S.c).forEach(function(r){cg[String(r[0])]=String(r[1]);cn[String(r[0])]=String(r[3]);});
    var prows=specialRowsV179_(S.p),pn={};prows.forEach(function(p){pn[String(p[0])]=String(p[3]);});
    var ev=function(cid,t,text,pid,tab,who){var g=cg[cid];if(!g)return;var o=out[g]||(out[g]={count:0,last:0,text:''});o.count++;var tt=(t instanceof Date)?t.getTime():new Date(t).getTime()||0;if(tt>=o.last){o.last=tt;o.text='«'+cn[cid]+'»: '+text;o.cid=cid;o.pid=pid||'';o.tab=tab||'post';o.who=who||'';}};
    var users={};specialRowsV179_(ensureSpecialGallerySchemaV184_().u).forEach(function(u){users[String(u[0])]=String(u[3]||'');});
    specialRowsV179_(S.a).forEach(function(a){ev(String(a[1]),a[4],users[String(a[3])]+(String(a[5])==='BAJA'?' se dio de baja':' se postuló'),String(a[3]),'post',users[String(a[3])]||'');});
    prows.forEach(function(p){ev(String(p[1]),p[7],String(p[3])+' entró como profesional','','pros','');});
    specialRowsV179_(S.s).forEach(function(x){if(String(x[5])==='ACTIVA'||String(x[5])==='BAJA_MODELO')ev(String(x[1]),x[4],(String(x[2])==='ADM'?'Administrador':(pn[String(x[2])]||'Un profesional'))+' eligió a '+(users[String(x[3])]||'una modelo'),String(x[3]),'sel',users[String(x[3])]||'');});
  }catch(e){}
  return out;
}

/* ===== V244 · vista previa segura para WhatsApp, portada garantizada, resumen de castings ===== */
function spCastSummaryV244_(){
  var out={};
  try{
    var sh=spSS_().getSheetByName('GaleriasEspecialesCastings_Tomauno');if(!sh||sh.getLastRow()<2)return out;
    specialRowsV179_(sh).forEach(function(r){var g=String(r[1]),o=out[g]||(out[g]={active:0,total:0,title:'',date:''});o.total++;
      if(String(r[9]||'ACTIVO').toUpperCase()!=='CERRADO'){o.active++;if(!o.title){o.title=String(r[3]||'');o.date=spDateTxtV246_(r[5]);}}});
  }catch(e){}
  return out;
}
function spFirstCachedImageV244_(g){
  try{var c=CacheService.getScriptCache(),f=specialFolderIdsV241_(g);for(var i=0;i<f.length;i++){var h=cacheGetBigV238_(c,'spfl_'+f[i])||cacheGetBigV238_(c,'spflL_'+f[i]);if(h&&h.length)return String(h[0].id);}}catch(e){}
  return '';
}
function spPersistCoverV244_(sh,row,fid){try{if(fid)sh.getRange(row,15,1,2).setValues([[fid,specialImageUrlV179_(fid)]]);}catch(e){}}
function getSpecialGalleryPreviewV244_(id){
  var hit=specialGalleryAnyRowV189_(String(id||''));if(!hit||String(hit.r[17]||'').toUpperCase()==='SI')return {success:false,msg:'No encontrada'};
  var g=specialObjV191_(hit.r,false);if(!g.visible)return {success:false,msg:'No disponible'};
  var cover=g.modelsMode?'':String(g.coverUrl||'');
  if(!cover&&!g.modelsMode){
    var fid=spFirstCachedImageV244_(g);
    if(!fid){try{var p0=SP_NOLIVE_;SP_NOLIVE_=false;try{var l=listFolderImagesV238_(String(g.folderId||''),true);if(!l.length&&g.externalDriveFolderId)l=listFolderImagesV238_(String(g.externalDriveFolderId),true);if(l.length)fid=String(l[0].id);}finally{SP_NOLIVE_=p0;}}catch(e){}}
    if(fid){cover=specialImageUrlV179_(fid);spPersistCoverV244_(ensureSpecialGallerySchemaV184_().g,hit.row,fid);}
  }
  var cs=spCastSummaryV244_()[String(hit.r[0])]||{active:0,title:'',date:''};
  return {success:true,name:g.name,description:g.description,isPrivate:!!g.passwordRequired,modelsMode:!!g.modelsMode,coverUrl:cover,castingActive:cs.active,castingTitle:cs.title,castingDate:cs.date};
}

/* ===== V244 · eliminar foto (papelera de Drive) y solicitudes de baja ===== */
function ensureRemovalSheetV244_(){
  var ss=spSS_(),n='GaleriasEspecialesSolicitudes_Tomauno',sh=ss.getSheetByName(n);
  if(!sh){sh=ss.insertSheet(n);sh.getRange(1,1,1,7).setValues([['ID','GalleryID','ModeloID','Fecha','Estado','Nota','FotoID']]);sh.setFrozenRows(1);}else if(sh.getLastColumn()<7){spEnsureColsV239_(sh,7);sh.getRange(1,7).setValue('FotoID');}
  return sh;
}
function spPurgePhotoRefsV244_(S,gid,pid){
  var keep=function(r){return !(String(r[1])===String(gid)&&String(r[2])===String(pid));};
  [S.v,S.r,S.d].forEach(function(sh){if(sh)try{spFilterRowsV243_(sh,keep);}catch(e){}});
  try{var ts=ensureSpecialTagSheetsV239_();spFilterRowsV243_(ts.t,keep);spFilterRowsV243_(ts.l,keep);}catch(e){}
}
/* Mueve la foto (ya oculta) a la papelera de Drive y borra sus registros. */
function deleteSpecialPhotoV244_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureSpecialGallerySchemaV184_(),gid=String(d.galleryId||''),pid=String(d.photoId||''),rows=specialRowsV179_(S.p),idx=-1;
  for(var i=0;i<rows.length;i++){if(String(rows[i][0])===pid&&String(rows[i][1])===gid){idx=i;break;}}
  if(idx<0)throw new Error('Primero ocultá la foto: recién ahí aparece la opción de eliminarla.');
  var r=rows[idx];if(String(r[12]||'').toUpperCase()!=='OCULTA')throw new Error('Primero ocultá la foto: recién ahí podés eliminarla.');
  var fid=String(r[7]||''),ok=false;
  try{DriveApp.getFileById(fid).setTrashed(true);ok=true;}catch(e){ok=false;}
  if(!ok)throw new Error('No se pudo mover a la papelera de Drive (la foto está en una carpeta que no es tuya). Queda oculta.');
  S.p.deleteRow(idx+2);spPurgePhotoRefsV244_(S,gid,pid);
  try{specialDropListV238_('x');cacheDropBigV238_(CacheService.getScriptCache(),'spglist_pub');}catch(e){}
  return {success:true};
}
/* MODELO: pide que eliminen sus fotos / darse de baja de la galería */
function requestSpecialRemovalV244_(d){
  var gid=String(d.galleryId||''),pid=String(d.pid||'');
  if(!spModelAuthV243_(gid,pid,String(d.token||'')))throw new Error('No pudimos reconocerte. Volvé a identificarte desde “Castings”.');
  var fid=String(d.photoId||'');
  if(fid){var okp=false;specialRowsV179_(ensureSpecialGallerySchemaV184_().p).forEach(function(r){if(String(r[0])===fid&&String(r[1])===gid&&String(r[3])===pid)okp=true;});if(!okp)throw new Error('Esa foto no es tuya.');}
  var sh=ensureRemovalSheetV244_(),rows=specialRowsV179_(sh);
  for(var i=0;i<rows.length;i++){if(String(rows[i][1])===gid&&String(rows[i][2])===pid&&String(rows[i][4])==='PENDIENTE'&&String(rows[i][6]||'')===fid)return {success:true,already:true};}
  sh.appendRow([Utilities.getUuid(),gid,pid,new Date(),'PENDIENTE',String(d.note||'').slice(0,300),fid]);
  return {success:true};
}
function getSpecialRemovalsV244_(q){
  if(String(q.pin||'')!=='3233')throw new Error('PIN inválido');
  var gid=String(q.id||''),S=ensureSpecialGallerySchemaV184_(),sh=ensureRemovalSheetV244_(),users=spUsersMapV243_(gid),cnt={};
  specialRowsV179_(S.p).forEach(function(r){if(String(r[1])===gid){var k=String(r[3]);cnt[k]=(cnt[k]||0)+1;}});
  var pm={};specialRowsV179_(S.p).forEach(function(r){pm[String(r[0])]={f:String(r[7]||''),s:String(r[12]||'').toUpperCase()};});
  var out=[];specialRowsV179_(sh).forEach(function(r){if(String(r[1])!==gid)return;var u=users[String(r[2])];out.push({id:String(r[0]),pid:String(r[2]),name:u?String(u.u[3]||''):'(modelo eliminada)',instagram:u?String(u.u[4]||''):'',whatsapp:u?String(u.u[5]||''):'',photos:cnt[String(r[2])]||0,date:r[3],state:String(r[4]),note:String(r[5]||''),photoId:String(r[6]||''),photoUrl:(r[6]&&pm[String(r[6])])?specialImageUrlV179_(pm[String(r[6])].f):'',photoHidden:!!(r[6]&&pm[String(r[6])]&&pm[String(r[6])].s==='OCULTA'),photoGone:!!(r[6]&&!pm[String(r[6])])});});
  out.sort(function(a,b){return (a.state==='PENDIENTE'?0:1)-(b.state==='PENDIENTE'?0:1);});
  return {success:true,requests:out};
}
function resolveSpecialRemovalV244_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var sh=ensureRemovalSheetV244_(),rows=specialRowsV179_(sh),idx=-1;
  for(var i=0;i<rows.length;i++){if(String(rows[i][0])===String(d.id||'')){idx=i;break;}}
  if(idx<0)throw new Error('Solicitud no encontrada.');
  var gid=String(rows[idx][1]),pid=String(rows[idx][2]),act=String(d.decision||''),S=ensureSpecialGallerySchemaV184_(),prows=specialRowsV179_(S.p),n=0,fail=0,fid=String(rows[idx][6]||'');
  if(act==='hide'){
    prows.forEach(function(r,j){if(String(r[1])===gid&&String(r[3])===pid&&(!fid||String(r[0])===fid)&&String(r[12]||'').toUpperCase()!=='OCULTA'){S.p.getRange(j+2,13).setValue('OCULTA');n++;}});
  }else if(act==='delete'){
    for(var j=prows.length-1;j>=0;j--){var r=prows[j];if(String(r[1])!==gid||String(r[3])!==pid||(fid&&String(r[0])!==fid))continue;
      var ok=false;try{DriveApp.getFileById(String(r[7]||'')).setTrashed(true);ok=true;}catch(e){}
      if(ok){S.p.deleteRow(j+2);spPurgePhotoRefsV244_(S,gid,String(r[0]));n++;}else{S.p.getRange(j+2,13).setValue('OCULTA');fail++;}
    }
  }else if(act!=='done')throw new Error('Acción inválida.');
  sh.getRange(idx+2,5).setValue('ATENDIDA');
  try{specialDropListV238_('x');cacheDropBigV238_(CacheService.getScriptCache(),'spglist_pub');}catch(e){}
  return {success:true,affected:n,failed:fail};
}

/* ===== V253 · galerías grandes: lectura de la carpeta en pasos + respuesta por tandas (como los álbumes de venta) ===== */
var SP_INDEXING_=false,SP_INDEXED_=0,SP_INDEX_BUDGET_MS_=22000;
function spSortFilesV253_(list){
  list.sort(function(a,b){var c=String(a.name||'').localeCompare(String(b.name||''),'es',{numeric:true,sensitivity:'base'});return c||(String(a.id)<String(b.id)?-1:1);});
  return list;
}
/* Lee la carpeta de Drive en pasos de ~22 s como máximo y recuerda dónde quedó (continuationToken).
   Cuando termina deja la lista completa ordenada en memoria (3 horas; el botón ACTUALIZAR la renueva al instante). Nunca devuelve una lista incompleta como si fuera completa. */
function spExifMsV255_(f){try{var m=f.imageMediaMetadata,v=m&&(m.time||m.date);if(!v)return 0;var x=String(v).replace(/^(\d{4}):(\d{2}):(\d{2})/,'$1-$2-$3').replace(' ','T');var t=Date.parse(x);return isNaN(t)?0:t;}catch(e){return 0;}}
function spDriveFastListV254_(folderId){
  try{
    if(typeof Drive==='undefined'||!Drive||!Drive.Files||typeof Drive.Files.list!=='function')return null;
    var q="'"+folderId+"' in parents and trashed=false and (mimeType='image/jpeg' or mimeType='image/png' or mimeType='image/webp')",out=[],tok='',guard=0,t0=Date.now(),v2=false;
    do{
      var res=null;
      if(!v2){try{res=Drive.Files.list({q:q,pageSize:1000,pageToken:tok||undefined,fields:'nextPageToken,files(id,name,createdTime,imageMediaMetadata(time))',supportsAllDrives:true,includeItemsFromAllDrives:true});}catch(e3){v2=true;}}
      if(v2)res=Drive.Files.list({q:q,maxResults:1000,pageToken:tok||undefined});
      var arr=(res&&(res.files||res.items))||[];
      arr.forEach(function(f){var t=Date.parse(f.createdTime||f.createdDate||'');out.push({id:String(f.id),name:String(f.name||f.title||''),t:isNaN(t)?0:t,k:spExifMsV255_(f)});});
      tok=(res&&res.nextPageToken)||'';guard++;
    }while(tok&&guard<200&&Date.now()-t0<150000);
    if(tok)return null;   /* incompleta: nunca se da por buena */
    return out;
  }catch(e){return null;}
}
function listFolderImagesStepV253_(folderId){
  folderId=String(folderId||'');if(!folderId)return {list:[],done:true};
  var cache=CacheService.getScriptCache(),kS='spfl_'+folderId,kL='spflL_'+folderId,kP='spflP_'+folderId,hit;
  if(SP_NOLIVE_&&!SP_FORCE_REFRESH_){hit=cacheGetBigV238_(cache,kS)||cacheGetBigV238_(cache,kL);return {list:hit||[],done:true};}
  if(SP_FORCE_REFRESH_){cacheDropBigV238_(cache,kP);cacheDropBigV238_(cache,kS);cacheDropBigV238_(cache,kL);}
  var st=cacheGetBigV238_(cache,kP);
  if(!st){hit=cacheGetBigV238_(cache,kS)||cacheGetBigV238_(cache,kL);if(hit&&hit.length)return {list:hit,done:true};}   /* una lista vacía guardada nunca se da por buena */
  if(!st){var _fast=spDriveFastListV254_(folderId);if(_fast){spSortFilesV253_(_fast);if(_fast.length){cachePutBigV238_(cache,kS,_fast,60);cachePutBigV238_(cache,kL,_fast,10800);}return {list:_fast,done:true};}}
  var list=(st&&st.list)?st.list:[],it,t0=Date.now();
  try{it=(st&&st.token)?DriveApp.continueFileIterator(st.token):DriveApp.getFolderById(folderId).getFiles();}
  catch(e){list=[];it=DriveApp.getFolderById(folderId).getFiles();}
  var n=0,done=false;
  while(true){
    if(!it.hasNext()){done=true;break;}
    var f=it.next();n++;
    var m=String(f.getMimeType()||'');
    if(/^image\/(jpeg|png|webp)$/i.test(m))list.push({id:f.getId(),name:f.getName(),t:f.getDateCreated().getTime()});
    if(n%100===0&&Date.now()-t0>SP_INDEX_BUDGET_MS_)break;
  }
  if(done){spSortFilesV253_(list);if(list.length){cachePutBigV238_(cache,kS,list,60);cachePutBigV238_(cache,kL,list,10800);}cacheDropBigV238_(cache,kP);return {list:list,done:true};}
  cachePutBigV238_(cache,kP,{list:list,token:it.getContinuationToken()},900);
  return {list:list.slice(),done:false};
}
/* Entrega la lista por tandas (offset/limit), siempre en el mismo orden (por nombre) y con el total real. */
function spSortV258_(r,p){
  var models=false;try{var _h=specialGalleryAnyRowV189_(String(p.id||''));models=!!(_h&&specialObjV191_(_h.r,false).modelsMode);}catch(e0){}r.defaultSort=models?'recent':'taken';
  var dm=function(x){var t=x.date?new Date(x.date).getTime():0;return isNaN(t)?0:t;},tk=function(x){var t=x.taken?new Date(x.taken).getTime():0;return (t&&!isNaN(t))?t:dm(x);};
  var nat=function(x,y){return String(x||'').localeCompare(String(y||''),'es',{numeric:true,sensitivity:'base'});};
  r.photos.sort(function(a,b){
    var c=models?(dm(b)-dm(a)):(tk(a)-tk(b));if(c)return c;
    c=models?nat(b.fileName,a.fileName):nat(a.fileName,b.fileName);if(c)return c;
    return (String(a.id)<String(b.id)?-1:1);
  });
  return r;
}
function spPageV253_(r,p){
  if(!r||!r.photos)return r;
  r.total=r.photos.length;
  if(r.indexing){r.photos=[];r.total=0;return r;}
  var lim=Number(p&&p.limit||0);if(!lim)return r;
  spSortV258_(r,p);
  var off=Math.max(0,Number(p.offset||0));lim=Math.min(600,Math.max(1,lim));
  r.photos=r.photos.slice(off,off+lim);r.offset=off;r.nextOffset=off+r.photos.length;r.hasMore=r.nextOffset<r.total;
  return r;
}

function getSpecialGalleryPhotosV239_(id,password,pin,voterToken,fingerprint,reactionToken){
  var r=getSpecialGalleryPhotosV197_(id,password,pin,voterToken,fingerprint,reactionToken),admin=String(pin)==='3233',hit=specialGalleryAnyRowV189_(id);
  if(!hit)return r;
  var g=specialObjV191_(hit.r,admin);
  try{if(r&&r.indexing)throw 0;if(!SP_FORCE_REFRESH_&&CacheService.getScriptCache().get('spx_'+id))throw 0;var _reg={};specialRowsV179_(ensureSpecialGallerySchemaV184_().p).forEach(function(x){if(String(x[1])===String(id)&&x[7])_reg[String(x[7])]=1});var _p0=SP_NOLIVE_;SP_NOLIVE_=false;var _ex;try{_ex=specialExtraCountV238_(g,_reg,false)}finally{SP_NOLIVE_=_p0}spPersistExtraV241_(ensureSpecialGallerySchemaV184_().g,hit.row,hit.r,_ex,true);CacheService.getScriptCache().put('spx_'+id,'1',120);}catch(_e){}
  var _cc=(!admin&&password&&String(password)!==String(hit.r[8]||''))?spCastByKeyV243_(String(id),password):null;
  if(_cc){try{
    var _CS=ensureCastingSheetsV243_(),_ok={},_us=spUsersMapV243_(String(id)),_pm={};
    specialRowsV179_(_CS.a).forEach(function(a){if(String(a[1])===String(_cc[0])&&String(a[5])==='POSTULADA')_ok[String(a[3])]=1;});
    specialRowsV179_(ensureSpecialGallerySchemaV184_().p).forEach(function(x){if(String(x[1])===String(id))_pm[String(x[0])]=String(x[3]||'');});
    r.photos=(r.photos||[]).filter(function(p){return _ok[_pm[String(p.id)]];});
    r.photos.forEach(function(p){var q=_us[_pm[String(p.id)]];if(q)p.model=spModelObjV242_(q.u);});
  }catch(_e){r.photos=[];}}
  if(admin){try{
    var _S=ensureSpecialGallerySchemaV184_(),_pr={},_ur={};
    var _pu=spProUsrV258_(_S,id);_pr=_pu.pr;_ur=_pu.ur;
    (r.photos||[]).forEach(function(p){var q=_pr[String(p.id)];if(!q)return;var u=_ur[q.pid];p.whatsapp=(u&&String(u[5]||''))||q.wa;if(g.modelsMode&&u)p.model=spModelObjV242_(u)});
  }catch(_e){}}
  try{if(!String(hit.r[14]||'')&&!g.modelsMode&&(r.photos||[]).length){var _f0=(r.photos||[]).filter(function(p){return !p.hidden&&p.fileId})[0];if(_f0)spPersistCoverV244_(ensureSpecialGallerySchemaV184_().g,hit.row,String(_f0.fileId));}}catch(_e){}
  if(!admin&&!g.tagsEnabled)return r;
  var sh=ensureSpecialTagSheetsV239_(),rtoken=String(reactionToken||'').trim(),tagMap={},leadMap={};
  specialRowsV179_(sh.t).forEach(function(x){
    if(String(x[1])!==String(id)||String(x[6])==='ELIMINADA')return;
    var st=String(x[6]),mine=!!rtoken&&String(x[8])===rtoken;
    if(!admin&&st!=='PUBLICADA'&&!(st==='PENDIENTE'&&mine))return;
    var k=String(x[2]);(tagMap[k]=tagMap[k]||[]).push({id:String(x[0]),role:String(x[3]),name:String(x[4]),instagram:String(x[5]),status:st,mine:mine});
  });
  if(admin){
    specialRowsV179_(sh.l).forEach(function(x){
      if(String(x[1])!==String(id)||String(x[11])==='ELIMINADO')return;
      var k=String(x[2]);(leadMap[k]=leadMap[k]||[]).push({id:String(x[0]),role:String(x[3]),name:String(x[4]),instagram:String(x[5]),whatsapp:String(x[6]),email:String(x[7]),status:String(x[11])});
    });
  }
  (r.photos||[]).forEach(function(p){p.tags=tagMap[p.id]||[];if(admin)p.leads=leadMap[p.id]||[];});
  return r;
}

function getSpecialGalleryPhotosV197_(id,password,pin,voterToken,fingerprint,reactionToken){
  var r=getSpecialGalleryPhotosV191_(id,password,pin),token=String(voterToken||'').trim(),finger=String(fingerprint||'').trim(),rtoken=String(reactionToken||'').trim();
  if(!token&&!finger&&!rtoken)return r;
  var s=ensureSpecialGallerySchemaV184_(),votedBy={},mine={};
  if(token||finger){
    spVRDV258_(s,id).v.forEach(function(v){
      if(String(v[1])!==String(id))return;
      if((token&&String(v[3]||'')===token)||(finger&&String(v[4]||'')===finger))votedBy[String(v[2])]=true;
    });
  }
  /* V235: qué reacciones dejó este visitante, para que queden marcadas al volver a abrir. */
  if(rtoken){
    spVRDV258_(s,id).r.forEach(function(x){
      if(String(x[1])!==String(id)||String(x[3])!==rtoken)return;
      var k=String(x[2]),t=String(x[4]);if(!mine[k])mine[k]={};mine[k][t]=true;
    });
  }
  (r.photos||[]).forEach(function(p){p.voted=!!votedBy[String(p.id)];p.mine=mine[String(p.id)]||{};});
  return r;
}
function unvoteSpecialPhotoV197_(d){
  var galleryId=String(d.galleryId||''),photoId=String(d.photoId||''),token=String(d.voterToken||'').trim(),finger=String(d.fingerprint||'').trim(),hit=specialGalleryAnyRowV189_(galleryId);
  if(!hit)throw new Error('Galería no encontrada.');
  var g=specialObjV191_(hit.r,false),state=specialVoteStateV180_(hit.r);
  if(!g.visible||!g.contest)throw new Error('La votación no está disponible.');
  if(state!=='ABIERTA')throw new Error(state==='PENDIENTE'?'La votación todavía no comenzó.':'La votación está cerrada.');
  if(g.passwordRequired&&String(d.pin||'')!=='3233'){var expected=specialVoteAccessTokenV180_(galleryId,String(hit.r[8]||''));if(String(d.accessToken||'')!==expected)throw new Error('Acceso de votación no autorizado.');}
  if(!token&&!finger)throw new Error('No se pudo identificar al votante.');
  var s=ensureSpecialGallerySchemaV184_(),rows=specialRowsV179_(s.v),rowToDelete=-1;
  for(var i=rows.length-1;i>=0;i--){var r=rows[i];if(String(r[1])!==galleryId||String(r[2])!==photoId)continue;if(token&&String(r[3]||'')===token){rowToDelete=i+2;break}if(!token&&finger&&String(r[4]||'')===finger){rowToDelete=i+2;break}}
  if(rowToDelete<0&&finger){for(var j=rows.length-1;j>=0;j--){var rr=rows[j];if(String(rr[1])===galleryId&&String(rr[2])===photoId&&String(rr[4]||'')===finger){rowToDelete=j+2;break}}}
  if(rowToDelete>0)s.v.deleteRow(rowToDelete);
  var fresh=specialRowsV179_(s.v),count=0;fresh.forEach(function(v){if(String(v[1])===galleryId&&String(v[2])===photoId)count++;});
  return {success:true,voted:false,voteCount:count};
}

/* V194 - moderación por fotógrafo y notificaciones persistentes de nuevas cargas. */
function ensureSpecialUploadActivityV194_(){
  var ss=spSS_(),name='Galerias_Uploads_Actividad';
  var sh=ss.getSheetByName(name);if(!sh)sh=ss.insertSheet(name);
  if(sh.getLastColumn()<6)sh.getRange(1,1,1,6).setValues([['ID','Fecha','GalleryID','PhotographerID','Archivo','Usuario']]);
  return sh;
}
function ensureSpecialUploadSeenV194_(){
  var ss=spSS_(),name='Galerias_Uploads_Vistas';
  var sh=ss.getSheetByName(name);if(!sh)sh=ss.insertSheet(name);
  if(sh.getLastColumn()<3)sh.getRange(1,1,1,3).setValues([['Usuario','UltimaFecha','UltimaFila']]);
  return sh;
}
function getSpecialUploadUnreadV194_(usuario){
  usuario=String(usuario||'ADM');var a=ensureSpecialUploadActivityV194_(),v=ensureSpecialUploadSeenV194_(),lastDate=0,lastRow=0;
  if(v.getLastRow()>1){var rows=v.getRange(2,1,v.getLastRow()-1,3).getValues();for(var i=rows.length-1;i>=0;i--)if(String(rows[i][0])===usuario){lastDate=rows[i][1] instanceof Date?rows[i][1].getTime():Number(rows[i][1]||0);lastRow=Number(rows[i][2]||0);break}}
  var unread=0,total=Math.max(0,a.getLastRow()-1);if(total){var rows=a.getRange(2,1,total,6).getValues();for(var j=0;j<rows.length;j++){var rr=j+2,dt=rows[j][1] instanceof Date?rows[j][1].getTime():new Date(rows[j][1]).getTime();if(rr>lastRow || (dt>lastDate))unread++}}
  return {success:true,unread:unread,total:total,lastRow:lastRow,lastDate:lastDate};
}
function markSpecialUploadsSeenV194_(usuario){
  usuario=String(usuario||'ADM');var a=ensureSpecialUploadActivityV194_(),v=ensureSpecialUploadSeenV194_(),last=a.getLastRow(),dt=Date.now(),row=0;
  if(v.getLastRow()>1){var ids=v.getRange(2,1,v.getLastRow()-1,1).getValues();for(var i=0;i<ids.length;i++)if(String(ids[i][0])===usuario){row=i+2;break}}
  if(row)v.getRange(row,2,1,2).setValues([[new Date(dt),last]]);else v.appendRow([usuario,new Date(dt),last]);
  return {success:true,unread:0};
}
/* ===== V243 · subidas nuevas por galería (qué galería, cuántas, desde cuándo) ===== */
function spSeenMapV243_(){
  var v=ensureSpecialUploadSeenV194_(),m={};
  if(v.getLastRow()>1)v.getRange(2,1,v.getLastRow()-1,2).getValues().forEach(function(r){m[String(r[0])]=(r[1] instanceof Date)?r[1].getTime():Number(r[1]||0);});
  return m;
}
function getSpecialUploadUnreadV243_(usuario){
  usuario=String(usuario||'ADM');
  var a=ensureSpecialUploadActivityV194_(),seen=spSeenMapV243_(),g0=seen[usuario]||0,names={};
  specialRowsV179_(ensureSpecialGallerySchemaV184_().g).forEach(function(r){if(String(r[17]||'').toUpperCase()==='SI')return;names[String(r[0])]=String(r[2]||'');});
  var total=Math.max(0,a.getLastRow()-1),cnt={},last={},first={},since={},unread=0,who={};
  if(total)a.getRange(2,1,total,4).getValues().forEach(function(r){
    var gid=String(r[2]);if(!names[gid])return;
    var dt=(r[1] instanceof Date)?r[1].getTime():new Date(r[1]).getTime(),gs=Math.max(g0,seen[usuario+'|'+gid]||0);
    if(dt>gs){if(r[3]){who[gid]=who[gid]||{};who[gid][String(r[3])]=Math.max(who[gid][String(r[3])]||0,dt);}cnt[gid]=(cnt[gid]||0)+1;if(!last[gid]||dt>last[gid])last[gid]=dt;if(!first[gid]||dt<first[gid])first[gid]=dt;since[gid]=gs;unread++;}
  });
  var pn=spWhoNamesV264_(who);
  var out=Object.keys(cnt).map(function(id){return {id:id,name:names[id],count:cnt[id],last:last[id],since:(since[id]>0?since[id]:(first[id]-1)),who:pn[id]||[]};}).sort(function(x,y){return y.last-x.last;});
  return {success:true,unread:unread,total:total,galleries:out};
}
function markSpecialUploadsSeenV243_(usuario,galleryId){
  usuario=String(usuario||'ADM');galleryId=String(galleryId||'');
  var v=ensureSpecialUploadSeenV194_(),key=galleryId?usuario+'|'+galleryId:usuario,row=0,now=new Date();
  if(v.getLastRow()>1){
    var ids=v.getRange(2,1,v.getLastRow()-1,1).getValues();
    for(var i=ids.length-1;i>=0;i--){
      var k=String(ids[i][0]);
      if(k===key&&!row)row=i+2;
      else if(!galleryId&&k.indexOf(usuario+'|')===0)v.deleteRow(i+2);
    }
    if(!galleryId&&row){ids=v.getRange(2,1,v.getLastRow()-1,1).getValues();row=0;for(var j=0;j<ids.length;j++){if(String(ids[j][0])===key){row=j+2;break;}}}
  }
  if(row)v.getRange(row,2,1,2).setValues([[now,0]]);else v.appendRow([key,now,0]);
  if(!galleryId){ // poda: registros de actividad de más de 45 días
    try{
      var a=ensureSpecialUploadActivityV194_(),total=Math.max(0,a.getLastRow()-1);
      if(total>200){
        var rows=a.getRange(2,1,total,6).getValues(),lim=Date.now()-45*864e5,keep=rows.filter(function(r){var t=(r[1] instanceof Date)?r[1].getTime():new Date(r[1]).getTime();return t>=lim;});
        if(keep.length<rows.length){a.getRange(2,1,total,6).clearContent();if(keep.length)a.getRange(2,1,keep.length,6).setValues(keep);}
      }
    }catch(e){}
  }
  return {success:true,unread:0};
}

function hideSpecialPhotographerV194_(d){
  var gid=String(d.galleryId||''),pid=String(d.photographerId||'');if(!gid||!pid)throw new Error('Falta galería o fotógrafo.');
  var s=ensureSpecialGallerySchemaV184_(),sh=s.p,rows=specialRowsV179_(sh),count=0;
  for(var i=rows.length-1;i>=0;i--){var r=rows[i];if(String(r[1])===gid&&String(r[3])===pid&&String(r[12]||'PUBLICADA')==='PUBLICADA'){sh.getRange(i+2,13).setValue('OCULTA');count++}}
  return {success:true,count:count};
}
function uploadSpecialPhotoV194_(d){
  var r=uploadSpecialPhotoV190_(d);
  try{var sh=ensureSpecialUploadActivityV194_();sh.appendRow([Utilities.getUuid(),new Date(),String(d.galleryId||''),String(d.photographerId||''),String(d.fileName||''),''])}catch(e){}
  return r;
}



/* V254 · una sola forma de leer carpetas: la lista guardada por pasos (la lectura en vivo de miles de fotos en un solo pedido era la causa de los cortes). */
function listFolderImagesV238_(folderId,allowStale){
  var st=listFolderImagesStepV253_(folderId);
  if(!st.done)throw new Error('INDEXING');
  return st.list;
}


/* ===== V260 · nota interna por modelo + mensajes admin ↔ modelo ===== */
var SP_MSG_SHEET_V260_='Mensajes_Modelos_Tomauno';
function spMsgSheetV260_(){
  var ss=spSS_(),sh=ss.getSheetByName(SP_MSG_SHEET_V260_);
  if(!sh){sh=ss.insertSheet(SP_MSG_SHEET_V260_);sh.getRange(1,1,1,8).setValues([['ID','GalleryID','PID','Fecha','De','Texto','LeidoAdm','LeidoModelo']]);}
  return sh;
}
function spMsgRowsV260_(){var sh=spMsgSheetV260_();if(sh.getLastRow()<2)return {sh:sh,rows:[]};return {sh:sh,rows:sh.getRange(2,1,sh.getLastRow()-1,8).getValues()};}
function spMsgObjV260_(r){var f=String(r[4]);return {id:String(r[0]),from:f,text:String(r[5]||''),date:r[3]instanceof Date?r[3].getTime():Number(r[3])||0,read:f==='ADM'?String(r[7])==='SI':String(r[6])==='SI'};}
/* no leídos por pid (los que escribió la modelo y el admin aún no abrió) */
function spMsgUnreadByPidV260_(gid){
  var o={};try{spMsgRowsV260_().rows.forEach(function(r){if(String(r[1])===String(gid)&&String(r[4])==='MODELO'&&String(r[6])!=='SI')o[String(r[2])]=(o[String(r[2])]||0)+1;});}catch(e){}
  return o;
}
function spMsgUnreadAdminV260_(){
  var by={},names={};
  var M=spMsgRowsV260_().rows;if(!M.length)return by;
  M.forEach(function(r){if(String(r[4])!=='MODELO'||String(r[6])==='SI')return;var g=String(r[1]);var b=by[g]||(by[g]={count:0,pid:'',t:0,who:'',last:''});b.count++;var t=r[3]instanceof Date?r[3].getTime():0;if(t>=b.t){b.t=t;b.pid=String(r[2]);b.last=String(r[5]||'').slice(0,120);}});
  var us=specialRowsV179_(ensureSpecialGallerySchemaV184_().u);us.forEach(function(u){names[String(u[0])]=String(u[3]||'');});
  Object.keys(by).forEach(function(g){by[g].who=names[by[g].pid]||'Una modelo';});
  return by;
}
function spMsgCleanV260_(t){return String(t||'').replace(/\r/g,'').trim().slice(0,1000);}
/* MODELO o ADMIN envía */
function modelMsgSendV260_(d){
  var gid=String(d.galleryId||''),pid=String(d.pid||''),admin=String(d.pin||'')==='3233',text=spMsgCleanV260_(d.text);
  if(text.length<1)throw new Error('Escribí el mensaje.');
  if(!admin&&!spModelAuthV243_(gid,pid,String(d.token||'')))throw new Error('No pudimos reconocerte. Identificate de nuevo.');
  if(!spUsersMapV243_(gid)[pid])throw new Error('Modelo no encontrada.');
  var X=spMsgRowsV260_(),pend=0;
  if(!admin)X.rows.forEach(function(r){if(String(r[1])===gid&&String(r[2])===pid&&String(r[4])==='MODELO'&&String(r[6])!=='SI')pend++;});
  if(pend>=15)throw new Error('Ya enviaste varios mensajes. Esperá la respuesta de Tomauno.');
  var _now=Date.now(),_de=admin?'ADM':'MODELO';
  for(var _i=X.rows.length-1;_i>=Math.max(0,X.rows.length-60);_i--){var _r=X.rows[_i];if(String(_r[1])===gid&&String(_r[2])===pid&&String(_r[4])===_de&&String(_r[5])===text&&(_now-(_r[3]instanceof Date?_r[3].getTime():0))<20000)return {success:true,id:String(_r[0]),duplicate:true};}
  var id=Utilities.getUuid();
  X.sh.appendRow([id,gid,pid,new Date(),admin?'ADM':'MODELO',text,admin?'SI':'',admin?'':'SI']);
  if(admin){try{X.sh.getRange(X.sh.getLastRow(),8).setValue('');}catch(e){}}
  return {success:true,id:id};
}
function spMsgThreadV260_(gid,pid,who){
  var X=spMsgRowsV260_(),out=[],marks=[];
  X.rows.forEach(function(r,i){if(String(r[1])!==gid||String(r[2])!==pid)return;out.push(spMsgObjV260_(r));
    if(who==='ADM'&&String(r[4])==='MODELO'&&String(r[6])!=='SI')marks.push([i+2,7]);
    if(who==='MODELO'&&String(r[4])==='ADM'&&String(r[7])!=='SI')marks.push([i+2,8]);});
  marks.forEach(function(m){X.sh.getRange(m[0],m[1]).setValue('SI');});
  if(who==='ADM'&&marks.length)spStampBump_();
  out.sort(function(a,b){return a.date-b.date;});
  return out.slice(-200);
}
function modelMsgThreadV260_(q){
  var gid=String(q.galleryId||''),pid=String(q.pid||'');
  if(!spModelAuthV243_(gid,pid,String(q.token||'')))throw new Error('No pudimos reconocerte.');
  return {success:true,messages:spMsgThreadV260_(gid,pid,'MODELO')};
}
function modelMsgCountV260_(q){
  var gid=String(q.galleryId||''),pid=String(q.pid||'');
  if(!spModelAuthV243_(gid,pid,String(q.token||'')))return {success:true,unread:0,auth:false};
  var n=0;spMsgRowsV260_().rows.forEach(function(r){if(String(r[1])===gid&&String(r[2])===pid&&String(r[4])==='ADM'&&String(r[7])!=='SI')n++;});
  return {success:true,unread:n,auth:true};
}
function modelMsgAdminV260_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var gid=String(d.galleryId||''),pid=String(d.pid||''),u=spUsersMapV243_(gid)[pid];if(!u)throw new Error('Modelo no encontrada.');
  var _um=spUsersMapV243_(gid),_nm=Object.keys(_um).map(function(k){return String(_um[k].u[3]||'')}).filter(function(x){return x});
  return {success:true,name:String(u.u[3]||''),whatsapp:String(u.u[5]||''),note:String(u.u[19]||''),names:_nm,messages:spMsgThreadV260_(gid,pid,'ADM')};
}
function modelMsgInboxV260_(q){
  var gid=String(q.galleryId||''),T={},us=spUsersMapV243_(gid);
  spMsgRowsV260_().rows.forEach(function(r){if(String(r[1])!==gid)return;var p=String(r[2]),t=T[p]||(T[p]={pid:p,name:us[p]?String(us[p].u[3]||''):'(modelo eliminada)',unread:0,total:0,last:'',lastFrom:'',t:0});
    t.total++;var tm=r[3]instanceof Date?r[3].getTime():0;if(tm>=t.t){t.t=tm;t.last=String(r[5]||'').slice(0,90);t.lastFrom=String(r[4]);}
    if(String(r[4])==='MODELO'&&String(r[6])!=='SI')t.unread++;});
  var l=Object.keys(T).map(function(k){return T[k];});l.sort(function(a,b){return (b.unread>0)-(a.unread>0)||b.t-a.t;});
  return {success:true,threads:l};
}
function modelNoteSaveV260_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var gid=String(d.galleryId||''),pid=String(d.pid||''),u=spUsersMapV243_(gid)[pid];if(!u)throw new Error('Modelo no encontrada.');
  var sh=ensureSpecialGallerySchemaV184_().u;spEnsureColsV239_(sh,20);
  try{if(!sh.getRange(1,20).getValue())sh.getRange(1,20).setValue('NotaInterna');}catch(e){}
  var t=String(d.text||'').replace(/\r/g,'').trim().slice(0,1500);
  sh.getRange(u.row,20).setValue(t);
  return {success:true,note:t};
}

/* ===== V261 · borrar una conversación ===== */
function modelMsgDeleteV261_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var gid=String(d.galleryId||''),pid=String(d.pid||''),sh=spMsgSheetV260_(),n0=Math.max(0,sh.getLastRow()-1);
  spFilterRowsV243_(sh,function(r){return !(String(r[1])===gid&&String(r[2])===pid);});
  return {success:true,deleted:n0-Math.max(0,sh.getLastRow()-1)};
}

/* ===== V263 · galería privada "solo subir": las modelos suben y ven solo sus fotos ===== */
function spIsPrivMV263_(gid){try{var h=specialGalleryAnyRowV189_(String(gid));return !!h&&String(h.r[41]||'').toUpperCase()==='SI'&&String(h.r[40]||'').toUpperCase()==='SI';}catch(e){return false;}}
function spPrivSaveV263_(sh,row,d){
  if(d.marksKey!==undefined){spEnsureColsV239_(sh,45);sh.getRange(row,45).setValue(String(d.marksKey||'').replace(/[\r\n\t]+/g,' ').trim().slice(0,30));}
  if(d.marksPublic!==undefined){spEnsureColsV239_(sh,44);sh.getRange(row,44).setValue(d.marksPublic===true?'SI':'NO');}
  if(d.noSelfVote!==undefined){spEnsureColsV239_(sh,43);sh.getRange(row,43).setValue(d.noSelfVote===true?'SI':'NO');}
  var want=d.modelsMode===true&&d.privateModels===true;
  sh.getRange(row,42).setValue(want?'SI':'NO');
  if(!want)return;
  var r=sh.getRange(row,1,1,sh.getLastColumn()).getValues()[0];
  if(String(r[7]||'').toUpperCase()==='SI'||!String(r[8]||'').trim()){sh.getRange(row,42).setValue('NO');throw new Error('La galería privada "solo subir" necesita el Acceso público apagado y una contraseña.');}
}
function spPrivOwnPhotosV263_(hit,q){
  var gid=String(hit.r[0]),pid=String(q.pid||''),empty={success:true,photos:[],total:0,offset:0,nextOffset:0,hasMore:false,ownOnly:true};
  if(!pid||!spModelAuthV243_(gid,pid,String(q.token||'')))return empty;
  var r=getSpecialGalleryPhotosV239_(gid,String(hit.r[8]||''),'',q.voterToken||'',q.fingerprint||'',q.reactionToken||'');
  if(!r||r.indexing)return r||empty;
  r.photos=(r.photos||[]).filter(function(p){return String(p.photographerId)===pid;});
  r.ownOnly=true;
  return spPageV253_(r,q);
}

/* ===== V264 · presentación de la modelo (bio) y nombres en el aviso de subida ===== */
function spBioV264_(v){if(v===undefined||v===null)return null;var t=String(v).replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,500);if(/^[=+\-@]/.test(t))t=' '+t;return t;}
function spWriteBioV264_(sh,rowNum,bio){
  if(bio===null||bio===undefined)return;
  spEnsureColsV239_(sh,21);
  try{if(!sh.getRange(1,21).getValue())sh.getRange(1,21).setValue('Presentacion');}catch(e){}
  sh.getRange(rowNum,21).setValue(bio);
}
function spWhoNamesV264_(who){
  var out={},ids=Object.keys(who||{});if(!ids.length)return out;
  var nm={};try{specialRowsV179_(ensureSpecialGallerySchemaV184_().u).forEach(function(u){nm[String(u[0])]=String(u[3]||'').trim();});}catch(e){}
  ids.forEach(function(g){var p=Object.keys(who[g]).sort(function(a,b){return who[g][b]-who[g][a];});out[g]=p.map(function(x){return nm[x]||'';}).filter(Boolean);});
  return out;
}

/* ===== V265 · álbumes eliminados: marca de pedidos huérfanos y autolimpieza ===== */
function spSeedLiveV265_(r){
  var ids={},names={};(r.events||[]).forEach(function(e){if(e.bridgeId)ids[String(e.bridgeId)]=1;if(e.id)ids[String(e.id)]=1;});
  var cfg=getAlbumConfigMap_();Object.keys(cfg).forEach(function(k){if(String(cfg[k]&&cfg[k].estadoAlbum||'').toUpperCase()==='BAJA')ids[k]=1;});
  var names={};(r.events||[]).forEach(function(e){[e.displayName,e.name,e.title,e.rawName].forEach(function(x){if(x)names[normTomauno_(x)]=1;});});
  Object.keys(cfg).forEach(function(k){var t=cfg[k]&&cfg[k].title;if(t)names[normTomauno_(t)]=1;});
  var o={n:(r.events||[]).length,ids:ids,names:names};
  CacheService.getScriptCache().put('spLive265',JSON.stringify(o),600);return o;
}
function spFlagGoneV265_(orders){
  if(!orders||!orders.length)return;
  var live=null;try{var t=CacheService.getScriptCache().get('spLive265');if(t)live=JSON.parse(t);}catch(e){}
  if(!live)live=spSeedLiveV265_(getEvents_(true));
  if(!live||!live.n)return;
  orders.forEach(function(o){var id=String(o.bridgeId||'');if(id){if(!live.ids[id])o.albumGone=true;}else if(o.evento&&live.names&&!live.names[normTomauno_(o.evento)])o.albumGone=true;});
}
function spAutoCleanV265_(r){
  if(!r||!r.events||!r.events.length)return;
  var cache=CacheService.getScriptCache();if(cache.get('spAC265'))return;cache.put('spAC265','1',1800);
  spCleanupV259_({confirm:'LIMPIAR',albumsOnly:true,events:r.events});
}

/* ===== V266 · Instagram de profesionales + "Etiquetar siempre" del casting ===== */
function spIgListV266_(v){return String(v||'').split(/[,;\n]+/).map(function(x){return x.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/[\/?].*$/,'').replace(/^@/,'').replace(/[^A-Za-z0-9._]/g,'');}).filter(Boolean).slice(0,6).map(function(x){return '@'+x.slice(0,30);}).join(', ');}
function spTagAlwaysV266_(v){return String(v||'').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,600);}
function editCastingProV266_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureCastingSheetsV243_(),rows=specialRowsV179_(S.p),name=String(d.name||'').trim(),wa=String(d.whatsapp||'').trim();
  if(name.length<2)throw new Error('Escribí el nombre.');if(spLast10V243_(wa).length<8)throw new Error('Escribí un WhatsApp válido.');
  for(var i=0;i<rows.length;i++){if(String(rows[i][0])===String(d.proId||'')&&String(rows[i][1])===String(d.castingId||'')){
    S.p.getRange(i+2,4,1,3).setValues([[name,wa,String(d.role||rows[i][5]||'').trim().slice(0,40)]]);S.p.getRange(i+2,9).setValue(spIgListV266_(d.instagram));
    return {success:true};}}
  throw new Error('Profesional no encontrado.');
}

/* ===== V267 · carpetas del sistema: nunca se listan ni se borran como álbum ===== */
function spIsSystemFolderV267_(id){
  id=String(id||'');if(!id)return false;if(id===ROOT_FOLDER_ID)return true;
  try{var nm=String(DriveApp.getFolderById(id).getName()||'').trim().toUpperCase();return ['GALERIAS_ESPECIALES','EXTERNOS','BORRADOS','ESTUDIANTINA_POSADAS_2026'].indexOf(nm)>=0;}catch(e){return false;}
}

/* ===== V268 · lista de álbumes en caché (inicio más rápido) ===== */
function spEventsCachedV268_(){
  var c=CacheService.getScriptCache(),h=null;
  try{var raw=c.get('spEv268');if(raw){h=JSON.parse(raw);}}catch(e){h=null;}
  if(h&&h.success&&h.events)return h;
  var r=getEvents_(false);
  try{var s=JSON.stringify(r);if(s.length<95000)c.put('spEv268',s,180);}catch(e2){}
  return r;
}
/* ===== V268 · marcas privadas del estudio sobre fotos de galerías especiales (etiqueta + comentario) ===== */
function spMarksSheetV268_(){
  var ss=spSS_(),sh=ss.getSheetByName('GaleriasEspecialesMarcas_Tomauno');
  if(!sh){sh=ss.insertSheet('GaleriasEspecialesMarcas_Tomauno');sh.appendRow(['ID','GalleryID','PhotoID','Etiqueta','Comentario','Fecha']);}
  return sh;
}
function spMarkTxtV268_(v,n){return String(v==null?'':v).replace(/[\r\n\t]+/g,' ').replace(/["'<>&]/g,'').trim().slice(0,n);}
function spMarksListV268_(gid){
  gid=String(gid||'');var sh=spMarksSheetV268_(),out=[];
  if(sh.getLastRow()>1)specialRowsV179_(sh).forEach(function(r){if(String(r[1])===gid&&String(r[3]))out.push({id:String(r[0]),photoId:String(r[2]),tag:String(r[3]),note:String(r[4]||'')});});
  return {success:true,marks:out};
}
function spMarkAddV268_(d){
  var gid=String(d.galleryId||'');if(!spMkAuthV279_(d,gid))throw new Error('Clave incorrecta');
  var pid=String(d.photoId||''),tag=spMarkTxtV268_(d.tag,40),note=spMarkTxtV268_(d.note,300);
  if(!gid||!pid)throw new Error('Faltan datos.');if(!tag)throw new Error('Escribí la etiqueta.');
  var sh=spMarksSheetV268_(),lock=LockService.getScriptLock();lock.waitLock(8000);var id=Utilities.getUuid();
  try{
    var dup=sh.getLastRow()>1&&specialRowsV179_(sh).some(function(r){return String(r[1])===gid&&String(r[2])===pid&&String(r[3]).toLowerCase()===tag.toLowerCase();});
    if(dup)throw new Error('Esa foto ya tiene esa etiqueta.');
    sh.appendRow([id,gid,pid,tag,note,new Date()]);
  }finally{lock.releaseLock();}
  return {success:true,mark:{id:id,photoId:pid,tag:tag,note:note}};
}
/* V279: las marcas las puede manejar el ADM (PIN) o quien tenga la «clave de marcas» de esa galería */
function spMkAuthV279_(d,gid){
  if(String(d.pin||'')==='3233')return true;
  var k=String(d.mkKey||'').trim();if(!k||!gid)return false;
  try{var h=specialGalleryAnyRowV189_(String(gid));return !!h&&String(h.r[44]||'').trim()===k;}catch(e){return false;}
}
function spMarkDelV268_(d){
  var id=String(d.markId||''),sh=spMarksSheetV268_(),n0=Math.max(0,sh.getLastRow()-1);
  if(!id)throw new Error('Faltan datos.');
  if(String(d.pin||'')!=='3233'){var _gid='';(sh.getLastRow()>1?specialRowsV179_(sh):[]).forEach(function(r){if(String(r[0])===id)_gid=String(r[1]);});if(!spMkAuthV279_(d,_gid))throw new Error('Clave incorrecta');}
  spFilterRowsV243_(sh,function(r){return String(r[0])!==id;});
  return {success:true,deleted:n0-Math.max(0,sh.getLastRow()-1)};
}

/* ===== V269 · historial global: trabajos de las modelos y agenda de profesionales ===== */
function spWa10V269_(w){var d=String(w||'').replace(/\D/g,'');return d.length>=10?d.slice(-10):d;}
/* Una modelo suma un trabajo por cada casting CERRADO en el que fue elegida (se une por WhatsApp entre galerías). */
function spWorksMapV269_(){
  var S=ensureCastingSheetsV243_(),closed={},um={},map={},seen={};
  specialRowsV179_(S.c).forEach(function(r){if(String(r[9]||'ACTIVO').toUpperCase()==='CERRADO')closed[String(r[0])]={gid:String(r[1]),title:String(r[3]||''),date:spDateTxtV246_(r[5])};});
  specialRowsV179_(S.s).forEach(function(x){
    if(String(x[5])!=='ACTIVA')return;var c=closed[String(x[1])];if(!c)return;
    if(!um[c.gid])um[c.gid]=spUsersMapV243_(c.gid);var u=um[c.gid][String(x[3])];if(!u)return;
    var wa=spWa10V269_(u.u[5]);if(!wa)return;var k=wa+'|'+String(x[1]);if(seen[k])return;seen[k]=1;
    (map[wa]=map[wa]||[]).push({cid:String(x[1]),title:c.title,date:c.date});
  });
  return map;
}
function spWorksOfV269_(map,wa,cid){var l=map[spWa10V269_(wa)]||[];return l.filter(function(w){return w.cid!==String(cid);}).map(function(w){return {title:w.title,date:w.date};});}
/* Agenda: todos los profesionales que pasaron por algún casting, unidos por WhatsApp. */
function spProAgendaV269_(){
  var S=ensureCastingSheetsV243_(),cast={},by={},order=[];
  specialRowsV179_(S.c).forEach(function(r){cast[String(r[0])]={title:String(r[3]||''),date:spDateTxtV246_(r[5])};});
  specialRowsV179_(S.p).forEach(function(p){
    var wa=spWa10V269_(p[4]),k=wa||('n:'+String(p[3]||'').toLowerCase().trim());if(!k||k==='n:')return;
    var o=by[k];if(!o){o=by[k]={name:'',whatsapp:'',instagram:'',roles:{},castings:{}};order.push(k);}
    if(String(p[3]||'').trim())o.name=String(p[3]).trim();if(String(p[4]||'').trim())o.whatsapp=String(p[4]).trim();
    if(String(p[8]||'').trim())o.instagram=String(p[8]).trim();if(String(p[5]||'').trim())o.roles[String(p[5]).trim()]=1;
    var c=cast[String(p[1])];if(c)o.castings[String(p[1])]=c;
  });
  var list=order.map(function(k){var o=by[k],cs=Object.keys(o.castings).map(function(i){return o.castings[i];});return {name:o.name,whatsapp:o.whatsapp,instagram:o.instagram,roles:Object.keys(o.roles),n:cs.length,castings:cs};});
  list.sort(function(a,b){return a.name.localeCompare(b.name,'es');});
  return {success:true,pros:list};
}

/* ===== V270 · agencia normalizada, marca "es de Tomauno" (solo ADM) y directorio global de modelos ===== */
function spAgencyKeyV270_(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'').replace(/1/g,'uno');}
function spIsTomaV270_(s){var k=spAgencyKeyV270_(s);return k.indexOf('tomauno')>=0;}
function spAgencyCanonV270_(s){s=String(s||'').trim();return spIsTomaV270_(s)?'Tomauno Models':s;}
/* items:[{galleryId,pid}] + value SI/NO. Una persona puede estar en varias galerías: el cliente manda todos sus registros. */
function spSetTomaV270_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var items=(d.items||[]).slice(0,800),val=String(d.value||'')==='SI'?'SI':'',sh=ensureSpecialGallerySchemaV184_().u;
  if(!items.length)throw new Error('Faltan datos.');
  spEnsureColsV239_(sh,22);try{if(!sh.getRange(1,22).getValue())sh.getRange(1,22).setValue('EsTomauno');}catch(e){}
  var rows=specialRowsV179_(sh),idx={};rows.forEach(function(r,i){idx[String(r[1])+'|'+String(r[0])]=i+2;});
  var n=0,lock=LockService.getScriptLock();lock.waitLock(8000);
  try{items.forEach(function(it){var row=idx[String(it.galleryId)+'|'+String(it.pid)];if(row){sh.getRange(row,22).setValue(val);n++;}});}finally{lock.releaseLock();}
  return {success:true,updated:n,value:val};
}
function spDirCachedV270_(){
  var c=CacheService.getScriptCache(),k='spdir270_'+spStampGet_(),hit=null;
  try{hit=cacheGetBigV238_(c,k);}catch(e){}
  if(hit)return hit;
  var r=spModelDirV270_();
  try{cachePutBigV238_(c,k,r,600);}catch(e2){}
  return r;
}
function spModelDirV270_(){
  var sc=ensureSpecialGallerySchemaV184_(),wm=spWorksMapV269_(),gname={},by={},order=[],pic={},pcount={};
  function gn(gid){if(gname[gid]===undefined){var h=null;try{h=specialGalleryRowV179_(gid);}catch(e){}gname[gid]=h?String(specialObjV191_(h.r,true).name||''):'';}return gname[gid];}
  var lastAct={};function bumpL(k,v){var t=v?new Date(v).getTime():0;if(t&&(!lastAct[k]||t>lastAct[k]))lastAct[k]=t;}
  try{var CS=ensureCastingSheetsV243_(),cg={};specialRowsV179_(CS.c).forEach(function(r){cg[String(r[0])]=String(r[1]);});
    specialRowsV179_(CS.a).forEach(function(a){bumpL((cg[String(a[1])]||'')+'|'+String(a[3]),a[4]);});}catch(eL){}
  specialRowsV179_(sc.p).forEach(function(r){var k=String(r[1])+'|'+String(r[3]);bumpL(k,r[2]);pcount[k]=(pcount[k]||0)+1;var st=String(r[12]||'PUBLICADA').toUpperCase();if(!pic[k]&&st==='PUBLICADA'&&r[7])pic[k]=String(r[7]);});
  specialRowsV179_(sc.u).forEach(function(u){
    var gid=String(u[1]),pid=String(u[0]),age=u[9],sex=String(u[18]||'');
    if((age===''||age===undefined||age===null)&&!sex)return;
    var name=String(u[3]||'').trim();if(!name)return;
    var wa=spWa10V269_(u[5]),key=wa||('g:'+gid+'|'+pid),pk=gid+'|'+pid,o=by[key];
    bumpL(pk,u[2]);var m=spModelObjV242_(u),rec={m:m,name:name,ig:String(u[4]||''),wa:String(u[5]||''),file:pic[pk]||'',np:pcount[pk]||0};
    if(!o){o=by[key]={rec:rec,ids:[],gals:{}};order.push(key);}
    else if(rec.np>o.rec.np||(!o.rec.file&&rec.file)){var keepT=o.rec.m.tomauno;o.rec=rec;o.rec.m.tomauno=o.rec.m.tomauno||keepT;}
    if(m.tomauno)o.rec.m.tomauno=true;if(m.staff)o.rec.m.staff=true;if(m.beauty)o.rec.m.beauty=true;
    o.last=Math.max(o.last||0,lastAct[pk]||0);
    o.ids.push({galleryId:gid,pid:pid});o.gals[gid]=gn(gid);
  });
  var list=order.map(function(k){var o=by[k],r=o.rec,m=r.m,w=wm[spWa10V269_(r.wa)]||[];
    return {name:r.name,instagram:r.ig,whatsapp:r.wa,file:r.file,photos:r.np,age:m.age,height:m.height,bust:m.bust,waist:m.waist,hip:m.hip,locality:m.locality,agency:m.agency,sex:m.sex,experience:m.experience,tomauno:!!m.tomauno,staff:!!m.staff,beauty:!!m.beauty,last:o.last||0,
      cand:!m.tomauno&&spIsTomaV270_(m.agency),works:w.length,gals:Object.keys(o.gals).map(function(g){return {id:g,name:o.gals[g]};}),ids:o.ids};});
  list.sort(function(a,b){return a.name.localeCompare(b.name,'es');});
  return {success:true,models:list};
}

/* ===== V271 · STAFF (destacadas), inactividad y eliminar perfil completo ===== */
function spSetStaffV271_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var items=(d.items||[]).slice(0,800),val=String(d.value||'')==='SI'?'SI':'',sh=ensureSpecialGallerySchemaV184_().u;
  if(!items.length)throw new Error('Faltan datos.');
  spEnsureColsV239_(sh,23);try{if(!sh.getRange(1,23).getValue())sh.getRange(1,23).setValue('Staff');}catch(e){}
  var rows=specialRowsV179_(sh),idx={};rows.forEach(function(r,i){idx[String(r[1])+'|'+String(r[0])]=i+2;});
  var n=0,lock=LockService.getScriptLock();lock.waitLock(8000);
  try{items.forEach(function(it){var row=idx[String(it.galleryId)+'|'+String(it.pid)];if(row){sh.getRange(row,23).setValue(val);n++;}});}finally{lock.releaseLock();}
  return {success:true,updated:n,value:val};
}
/* Borra TODO lo de una modelo (en cada galería donde esté): datos, postulaciones, selecciones, mensajes y fotos (a la papelera de Drive). */
function spDeleteProfileV271_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var items=(d.items||[]).slice(0,40);if(!items.length)throw new Error('Faltan datos.');
  var sc=ensureSpecialGallerySchemaV184_(),keys={},pids={};
  items.forEach(function(it){keys[String(it.galleryId)+'|'+String(it.pid)]=1;pids[String(it.pid)]=String(it.galleryId);});
  var urows=specialRowsV179_(sc.u).filter(function(u){return keys[String(u[1])+'|'+String(u[0])];});
  if(!urows.length)throw new Error('No se encontró el perfil.');
  if(!d.force&&urows.some(function(u){return String(u[22]||'').toUpperCase()==='SI';}))throw new Error('Es una modelo STAFF: quitale la estrella antes de eliminarla.');
  var lock=LockService.getScriptLock();lock.waitLock(15000);var files=[],res={fotos:0,postulaciones:0,selecciones:0,mensajes:0};
  try{
    res.fotos=spFilterRowsV243_(sc.p,function(r){if(keys[String(r[1])+'|'+String(r[3])]){if(r[7])files.push(String(r[7]));return false;}return true;});
    try{var CS=ensureCastingSheetsV243_(),cg={};specialRowsV179_(CS.c).forEach(function(r){cg[String(r[0])]=String(r[1]);});
      res.postulaciones=spFilterRowsV243_(CS.a,function(a){return !keys[(cg[String(a[1])]||'')+'|'+String(a[3])];});
      res.selecciones=spFilterRowsV243_(CS.s,function(x){return !keys[(cg[String(x[1])]||'')+'|'+String(x[3])];});}catch(eC){}
    try{res.mensajes=spFilterRowsV243_(spMsgSheetV260_(),function(r){return !keys[String(r[1])+'|'+String(r[2])];});}catch(eM){}
    spFilterRowsV243_(sc.u,function(u){return !keys[String(u[1])+'|'+String(u[0])];});
  }finally{lock.releaseLock();}
  files.forEach(function(f){spTrashFileV244_(f);});
  return {success:true,deleted:urows.length,files:files.length,detail:res};
}

/* ===== V272 · marcas (Tomauno / STAFF / BEAUTY) por WhatsApp en todas las galerías, nombres con mayúscula inicial ===== */
function spTitleCaseV272_(s){
  s=String(s||'').trim();if(!s)return s;
  if(s!==s.toLowerCase()&&s!==s.toUpperCase())return s;
  var small={de:1,del:1,la:1,las:1,los:1,y:1,e:1,da:1,di:1,do:1,van:1,von:1};
  return s.toLowerCase().split(/\s+/).map(function(w,i){if(i>0&&small[w])return w;return w.replace(/(^|[-'’])([a-zà-ÿ])/g,function(m,a,b){return a+b.toUpperCase();});}).join(' ');
}
function spSetFlagV272_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var map={tomauno:22,staff:23,beauty:24},flag=String(d.flag||''),col=map[flag];if(!col)throw new Error('Marca inválida.');
  var items=(d.items||[]).slice(0,800),val=String(d.value||'')==='SI'?'SI':((flag==='tomauno'&&String(d.value||'')==='NO')?'NO':''),sh=ensureSpecialGallerySchemaV184_().u;
  if(!items.length)throw new Error('Faltan datos.');
  spEnsureColsV239_(sh,24);
  try{var H=['EsTomauno','Staff','Beauty'];for(var h=0;h<3;h++){if(!sh.getRange(1,22+h).getValue())sh.getRange(1,22+h).setValue(H[h]);}}catch(e){}
  var rows=specialRowsV179_(sh),idx={},targets={},wa={};
  rows.forEach(function(r,i){idx[String(r[1])+'|'+String(r[0])]=i+2;});
  items.forEach(function(it){var row=idx[String(it.galleryId)+'|'+String(it.pid)];if(row){targets[row]=1;var w=spWa10V269_(rows[row-2][5]);if(w)wa[w]=1;}});
  rows.forEach(function(r,i){var w=spWa10V269_(r[5]);if(w&&wa[w])targets[i+2]=1;});
  var n=0,lock=LockService.getScriptLock();lock.waitLock(8000);
  try{Object.keys(targets).forEach(function(rw){sh.getRange(Number(rw),col).setValue(val);if(flag==='tomauno'&&val==='SI')sh.getRange(Number(rw),16).setValue('Tomauno Models');if(flag==='tomauno'&&val==='NO'&&spIsTomaV270_(rows[Number(rw)-2][15]))sh.getRange(Number(rw),16).setValue('Freelance');n++;});}finally{lock.releaseLock();}
  return {success:true,updated:n,value:val,flag:flag};
}

/* ===== V274 · revisión Tomauno (NO es), fotos de una modelo, marcas con color/panel público, marcado en lote ===== */
function spTomaRejectedV274_(sh,row){
  var rows=specialRowsV179_(sh),me=rows[row-2];if(!me)return false;
  if(String(me[21]||'').toUpperCase()==='NO')return true;
  var w=spWa10V269_(me[5]);if(!w)return false;
  return rows.some(function(u){return spWa10V269_(u[5])===w&&String(u[21]||'').toUpperCase()==='NO';});
}
function spModelPhotosV274_(q){
  if(String(q.pin||'')!=='3233')throw new Error('PIN inválido');
  var set={};String(q.ids||'').split(',').forEach(function(x){x=x.trim();if(x)set[x]=1;});
  var out=[];
  specialRowsV179_(ensureSpecialGallerySchemaV184_().p).forEach(function(r){
    var k=String(r[1])+':'+String(r[3]);if(!set[k]||!r[7])return;
    if(String(r[12]||'PUBLICADA').toUpperCase()!=='PUBLICADA')return;
    out.push({fileId:String(r[7]),galleryId:String(r[1]),t:(r[2] instanceof Date)?r[2].getTime():0});
  });
  out.sort(function(a,b){return b.t-a.t;});
  return {success:true,photos:out.slice(0,80)};
}
function spMarkOrderV274_(rows,gid){
  var o=[],seen={};
  rows.forEach(function(r){if(String(r[1])!==gid||!String(r[3]))return;var k=String(r[3]).toLowerCase();if(!seen[k]){seen[k]=1;o.push(String(r[3]));}});
  return o;
}
function spMarksListV274_(gid){
  gid=String(gid||'');var sh=spMarksSheetV268_(),out=[],rows=sh.getLastRow()>1?specialRowsV179_(sh):[];
  rows.forEach(function(r){if(String(r[1])===gid&&String(r[3]))out.push({id:String(r[0]),photoId:String(r[2]),tag:String(r[3]),note:String(r[4]||'')});});
  return {success:true,marks:out,order:spMarkOrderV274_(rows,gid)};
}
/* Marca (o quita) la misma marca en muchas fotos de una vez. */
function spMarksBulkV274_(d){
  var gid=String(d.galleryId||'');if(!spMkAuthV279_(d,gid))throw new Error('Clave incorrecta');
  var tag=spMarkTxtV268_(d.tag,40),ids=(d.photoIds||[]).slice(0,600).map(String);
  if(!gid||!tag||!ids.length)throw new Error('Faltan datos.');
  var sh=spMarksSheetV268_(),low=tag.toLowerCase(),lock=LockService.getScriptLock();lock.waitLock(8000);
  try{
    var rows=sh.getLastRow()>1?specialRowsV179_(sh):[];
    if(d.remove===true){
      var set={};ids.forEach(function(x){set[x]=1;});var n0=rows.length;
      spFilterRowsV243_(sh,function(r){return !(String(r[1])===gid&&set[String(r[2])]&&String(r[3]).toLowerCase()===low);});
      return {success:true,removed:n0-Math.max(0,sh.getLastRow()-1)};
    }
    var have={};rows.forEach(function(r){if(String(r[1])===gid&&String(r[3]).toLowerCase()===low)have[String(r[2])]=1;});
    var add=[],marks=[],now=new Date();
    ids.forEach(function(pid){if(have[pid])return;have[pid]=1;var id=Utilities.getUuid();add.push([id,gid,pid,tag,'',now]);marks.push({id:id,photoId:pid,tag:tag,note:''});});
    if(add.length)sh.getRange(sh.getLastRow()+1,1,add.length,6).setValues(add);
    return {success:true,marks:marks};
  }finally{lock.releaseLock();}
}
/* Panel «Encontrá tus fotos»: solo nombre de la marca + fotos. Las notas privadas nunca salen. */
function spMarksPublicV274_(q){
  var id=String(q.id||''),hit=null;try{hit=specialGalleryAnyRowV189_(id);}catch(e){}
  var empty={success:true,tags:[]};if(!hit)return empty;
  var g=specialObjV191_(hit.r,false);if(!g.marksPublic)return empty;
  var admin=String(q.pin||'')==='3233',priv=String(hit.r[7]||'').toUpperCase()!=='SI';
  if(!admin&&priv&&!spPassOkV243_(hit,String(q.password||'')))return empty;
  var sh=spMarksSheetV268_(),rows=sh.getLastRow()>1?specialRowsV179_(sh):[],order=spMarkOrderV274_(rows,id),by={};
  rows.forEach(function(r){if(String(r[1])!==id||!String(r[3]))return;var k=String(r[3]).toLowerCase();(by[k]=by[k]||[]).push(String(r[2]));});
  return {success:true,tags:order.map(function(t,i){return {tag:t,ci:i,ids:by[t.toLowerCase()]||[]};})};
}

/* ===== V275 · vista previa rápida del link de álbum (nombre + foto de portada) y nueva revisión de Tomauno ===== */
function spTomaReReviewV275_(sh,row){
  var rows=specialRowsV179_(sh),me=rows[row-2];if(!me)return;var w=spWa10V269_(me[5]);
  rows.forEach(function(u,i){if(String(u[21]||'').toUpperCase()!=='NO')return;if(i+2===row||(w&&spWa10V269_(u[5])===w))sh.getRange(i+2,22).setValue('');});
}
/* Rápido: usa la hoja de configuración (no recorre todas las carpetas). Portada = elegida a mano o la primera foto. */
function albumPreviewV275_(id){
  id=String(id||'').trim();if(!id)return {success:false,msg:'Falta el álbum.'};
  var cache=CacheService.getScriptCache(),k='alpv275_'+id;
  try{var h=cache.get(k);if(h)return JSON.parse(h);}catch(e0){}
  var out=null;
  try{
    var cfg=(getAlbumConfigMap_()||{})[id]||null,name='',desc='',pass='',src=id;
    if(cfg){name=String(cfg.title||'');desc=String(cfg.description||'');pass=String(cfg.pass||'');if(cfg.sourceFolderId)src=String(cfg.sourceFolderId);}
    if(!name||(!cfg)){
      var f=DriveApp.getFolderById(id),info=parseAlbumFolder_(f);
      if(!name)name=String(info.displayName||f.getName()||'');if(!cfg)pass=String(info.pass||'');
    }
    var fid='';
    if(!pass){
      try{fid=PropertiesService.getScriptProperties().getProperty('alcov_'+id)||'';}catch(e1){}
      if(!fid){
        try{
          var it=DriveApp.getFolderById(src).getFiles(),best=null,best_n='',n=0;
          while(it.hasNext()&&n<80){var fl=it.next();n++;
            if(String(fl.getMimeType()||'').indexOf('image/')!==0)continue;
            var nm=String(fl.getName()||'');if(!best||nm<best_n){best=fl;best_n=nm;}}
          if(best)fid=best.getId();
        }catch(e2){}
      }
    }
    out={success:true,name:name,description:desc,protectedAlbum:!!pass,fileId:fid};
  }catch(e){out={success:false,msg:String(e&&e.message||e)};}
  try{cache.put(k,JSON.stringify(out),out.success?600:60);}catch(e3){}
  return out;
}

/* V276 · eliminar de una vez las fotos OCULTAS elegidas (a la papelera de Drive). Solo borra las que están ocultas. */
function trashHiddenBulkV276_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureSpecialGallerySchemaV184_(),gid=String(d.galleryId||''),want={},ids=(d.photoIds||[]).slice(0,80),k;
  for(k=0;k<ids.length;k++)want[String(ids[k])]=1;
  var rows=specialRowsV179_(S.p),hit=[];
  for(var i=0;i<rows.length;i++){var r=rows[i];if(String(r[1])===gid&&want[String(r[0])]&&String(r[12]||'').toUpperCase()==='OCULTA')hit.push(i);}
  var deleted=[],failed=0;
  for(var j=hit.length-1;j>=0;j--){
    var r2=rows[hit[j]],ok=false;
    try{DriveApp.getFileById(String(r2[7]||'')).setTrashed(true);ok=true;}catch(e){ok=false;}
    if(!ok){failed++;continue;}
    S.p.deleteRow(hit[j]+2);spPurgePhotoRefsV244_(S,gid,String(r2[0]));deleted.push(String(r2[0]));
  }
  try{specialDropListV238_('x');cacheDropBigV238_(CacheService.getScriptCache(),'spglist_pub');}catch(e){}
  return {success:true,deleted:deleted,failed:failed};
}

/* V276 · ¿esta modelo/fotógrafo ya subió estas fotos? Se compara por huella (nombre+peso+fecha del archivo original) y, en fotos viejas, por nombre. */
function checkSpecialDupsV276_(d){
  var gid=String(d.galleryId||''),pid=String(d.pid||''),items=(d.items||[]).slice(0,80);
  var ps=ensureSpecialGallerySchemaV184_(),fps={},names={},i;
  specialRowsV179_(ps.p).forEach(function(r){if(String(r[1])!==gid||String(r[3])!==pid)return;var f=String(r[13]||'');if(f)fps[f]=1;else names[String(r[8]||'')]=1;});
  var dups=[];
  for(i=0;i<items.length;i++){
    var n=String(items[i].n||'').replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ._ -]/g,'_').slice(0,140),fp=String(items[i].fp||'').slice(0,160);
    dups.push(!!((fp&&fps[fp])||names[n]));
  }
  return {success:true,dups:dups};
}

/* V276 · ¿quién ve cada casting?  aud = '' (todas) | tokens separados por | : TOM (Tomauno Models), STAFF, BEAUTY o el nombre de una marca (cualquiera alcanza). */
function spAudV276_(x){
  var t=String(x||'').split('|').map(function(v){return String(v).replace(/[|<>]/g,'').trim().slice(0,40);}).filter(function(v){return v&&v.toUpperCase()!=='ALL';});
  var seen={},out=[];t.forEach(function(v){var k=v.toLowerCase();if(!seen[k]){seen[k]=1;out.push(/^(TOM|STAFF|BEAUTY)$/i.test(v)?v.toUpperCase():v);}});
  return out.join('|').slice(0,240);
}
function spEligV276_(gid,pid,aud){
  aud=String(aud||'');if(!aud)return true;
  var u=spUsersMapV243_(gid)[String(pid)];if(!u)return false;var row=u.u,toks=aud.split('|'),marks=[],i;
  for(i=0;i<toks.length;i++){var t=toks[i];
    if(t==='TOM'){if(String(row[21]||'').toUpperCase()==='SI')return true;}
    else if(t==='STAFF'){if(String(row[22]||'').toUpperCase()==='SI')return true;}
    else if(t==='BEAUTY'){if(String(row[23]||'').toUpperCase()==='SI')return true;}
    else marks.push(t.toLowerCase());}
  if(!marks.length)return false;
  var mine={};specialRowsV179_(ensureSpecialGallerySchemaV184_().p).forEach(function(r){if(String(r[1])===String(gid)&&String(r[3])===String(pid))mine[String(r[0])]=1;});
  var sh=spMarksSheetV268_(),rows=sh.getLastRow()>1?specialRowsV179_(sh):[];
  for(i=0;i<rows.length;i++){var m=rows[i];if(String(m[1])===String(gid)&&mine[String(m[2])]&&marks.indexOf(String(m[3]).toLowerCase())>=0)return true;}
  return false;
}

/* V278 · renombrar una marca en toda la galería (si el nuevo nombre ya existe, se unen sin duplicar fotos) */
function renameMarkV278_(d){
  var gid=String(d.galleryId||'');if(!spMkAuthV279_(d,gid))throw new Error('Clave incorrecta');
  var from=String(d.from||'').trim(),to=String(d.to||'').trim().slice(0,40);
  if(!from||!to)throw new Error('Falta el nombre.');
  var sh=spMarksSheetV268_(),rows=sh.getLastRow()>1?specialRowsV179_(sh):[],fl=from.toLowerCase(),tl=to.toLowerCase(),has={},del=[],n=0,i;
  for(i=0;i<rows.length;i++){var r=rows[i];if(String(r[1])===gid&&String(r[3]).toLowerCase()===tl)has[String(r[2])]=1;}
  for(i=0;i<rows.length;i++){var r2=rows[i];if(String(r2[1])!==gid||String(r2[3]).toLowerCase()!==fl)continue;
    if(has[String(r2[2])]&&fl!==tl){del.push(i+2);}else{sh.getRange(i+2,4).setValue(to);has[String(r2[2])]=1;n++;}}
  del.sort(function(a,b){return b-a;}).forEach(function(rw){sh.deleteRow(rw);});
  return {success:true,renamed:n,merged:del.length};
}

/* V282: borrar una marca entera (de todas las fotos de la galería) */
function deleteMarkTagV282_(d){
  var gid=String(d.galleryId||'');if(!spMkAuthV279_(d,gid))throw new Error('Clave incorrecta');
  var tag=String(d.tag||'').trim().toLowerCase();if(!tag)throw new Error('Falta el nombre.');
  var sh=spMarksSheetV268_(),rows=sh.getLastRow()>1?specialRowsV179_(sh):[],del=[],i;
  for(i=0;i<rows.length;i++){if(String(rows[i][1])===gid&&String(rows[i][3]).toLowerCase()===tag)del.push(i+2);}
  del.sort(function(a,b){return b-a;}).forEach(function(rw){sh.deleteRow(rw);});
  return {success:true,deleted:del.length};
}

/* V279: agencias que ya escribieron otras modelos (para ofrecerlas en la lista la próxima vez) */
function spAgenciesV279_(){
  var fixed=/^(tomauno|toma\s*uno|vanguardia|vidal|ipdea|angel\s*models|alta\s*models|sin agencia|freelance|ninguna)/i,seen={},out=[];
  try{var s=ensureSpecialGallerySchemaV184_(),rows=specialRowsV179_(s.u);
    rows.forEach(function(u){var a=String(u[15]||'').trim();if(a.length<2||fixed.test(a))return;var k=a.toLowerCase();if(!seen[k]){seen[k]=1;out.push(a);}});
  }catch(e){}
  out.sort(function(a,b){return a.localeCompare(b,'es');});
  return {success:true,agencies:out.slice(0,40)};
}

/* ---------- V284 · trabajos realizados + reseñas ---------- */
function spRevSheetV284_(){
  var ss=spSS_(),n='GaleriasEspecialesResenas_Tomauno',sh=ss.getSheetByName(n);
  if(!sh){sh=ss.insertSheet(n);sh.getRange(1,1,1,12).setValues([['ID','GalleryID','CastingID','ModeloID','Autor','Rol','Whatsapp','Estrellas','Texto','Estado','Fecha','Invitado']]);sh.setFrozenRows(1);}
  return sh;
}
function spModelNamesV284_(gid){
  var m={};try{specialRowsV179_(ensureSpecialGallerySchemaV184_().u).forEach(function(r){if(String(r[1])===String(gid))m[String(r[0])]=String(r[3]||'');});}catch(e){}return m;
}
function spSelModelsV284_(S,cid){
  var o={},l=[];specialRowsV179_(S.s).forEach(function(x){if(String(x[1])===String(cid)&&String(x[5])==='ACTIVA'&&!o[String(x[3])]){o[String(x[3])]=1;l.push(String(x[3]));}});return l;
}
function closeCastingV284_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var S=ensureCastingSheetsV243_(),cr=spCastRowV243_(S,d.id);if(!cr)throw new Error('Casting no encontrado.');
  spEnsureColsV239_(S.c,20);
  var oc=String(d.outcome||'').toUpperCase();if(oc!=='REALIZADO'&&oc!=='CANCELADO')oc='';
  S.c.getRange(cr.row,10).setValue('CERRADO');S.c.getRange(cr.row,19).setValue(oc);
  var key=String(S.c.getRange(cr.row,20).getValue()||'');
  if(oc==='REALIZADO'&&!key){key=Utilities.getUuid().replace(/-/g,'').slice(0,14);S.c.getRange(cr.row,20).setValue(key);}
  return {success:true,status:'CERRADO',outcome:oc,reviewKey:oc==='REALIZADO'?key:''};
}
function spReviewCastV284_(S,d){
  var cr=spCastRowV243_(S,d.castingId);if(!cr)throw new Error('Casting no encontrado.');
  var k=String(cr.r[19]||'');if(!k||k!==String(d.rk||'')||String(cr.r[18]||'')!=='REALIZADO')throw new Error('Este link de reseñas no es válido.');
  return cr;
}
function castingReviewInfoV284_(d){
  var S=ensureCastingSheetsV243_(),cr=spReviewCastV284_(S,d),gid=String(cr.r[1]),names=spModelNamesV284_(gid),cid=String(d.castingId);
  var models=spSelModelsV284_(S,cid).map(function(p){return {pid:p,name:names[p]||'Modelo'};});
  var o={success:true,title:String(cr.r[3]||''),date:spDateTxtV246_(cr.r[5]),place:String(cr.r[6]||''),models:models};
  var w=spLast10V243_(d.wa);if(w.length>=8){specialRowsV179_(S.p).forEach(function(p){if(String(p[1])===cid&&spLast10V243_(p[4])===w){o.pro={name:String(p[3]||''),role:String(p[5]||'')};}});}
  return o;
}
function addCastingReviewV284_(d){
  var S=ensureCastingSheetsV243_(),cr=spReviewCastV284_(S,d),cid=String(d.castingId),gid=String(cr.r[1]);
  var name=String(d.name||'').trim().slice(0,60),role=String(d.role||'').trim().slice(0,40),w=spLast10V243_(d.wa);
  if(name.length<2)throw new Error('Escribí tu nombre.');if(w.length<8)throw new Error('Escribí tu WhatsApp (no se muestra públicamente).');
  var ok={};spSelModelsV284_(S,cid).forEach(function(p){ok[p]=1;});
  var items=(d.items||[]).filter(function(i){return ok[String(i.pid)]&&Number(i.stars)>=1&&Number(i.stars)<=5;});
  if(!items.length)throw new Error('Elegí las estrellas de al menos una modelo.');
  var known=false;specialRowsV179_(S.p).forEach(function(p){if(String(p[1])===cid&&spLast10V243_(p[4])===w)known=true;});
  var sh=spRevSheetV284_(),rows=specialRowsV179_(sh),st=known?'APROBADA':'PENDIENTE';
  items.forEach(function(i){
    var text=String(i.text||'').trim().slice(0,400),stars=Math.round(Number(i.stars)),found=0;
    for(var k=0;k<rows.length;k++){if(String(rows[k][2])===cid&&String(rows[k][3])===String(i.pid)&&spLast10V243_(rows[k][6])===w){found=k+2;break;}}
    var row=[found?rows[found-2][0]:'rv'+Utilities.getUuid().replace(/-/g,'').slice(0,10),gid,cid,String(i.pid),name,role,String(d.wa||'').trim(),stars,text,st,new Date(),known?'':'SI'];
    if(found)sh.getRange(found,1,1,12).setValues([row]);else sh.appendRow(row);
  });
  return {success:true,pending:!known,count:items.length};
}
function spApprovedV284_(gid){return specialRowsV179_(spRevSheetV284_()).filter(function(r){return String(r[1])===String(gid)&&String(r[9])==='APROBADA';});}
function modelReviewsV284_(d){
  var gid=String(d.galleryId||''),pid=String(d.pid||''),S=ensureCastingSheetsV243_(),jobs={},titles={};
  specialRowsV179_(S.c).forEach(function(r){if(String(r[1])===gid&&String(r[18]||'')==='REALIZADO')titles[String(r[0])]=String(r[3]||'');});
  specialRowsV179_(S.s).forEach(function(x){if(String(x[5])==='ACTIVA'&&String(x[3])===pid&&titles[String(x[1])]!==undefined)jobs[String(x[1])]=1;});
  var list=spApprovedV284_(gid).filter(function(r){return String(r[3])===pid;}),sum=0;
  list.forEach(function(r){sum+=Number(r[7])||0;});
  return {success:true,jobs:Object.keys(jobs).length,count:list.length,avg:list.length?Math.round(sum/list.length*10)/10:0,
    reviews:list.map(function(r){return {author:String(r[4]),role:String(r[5]),stars:Number(r[7]),text:String(r[8]),date:r[10],casting:titles[String(r[2])]||''};}).reverse()};
}
function adminReviewsV284_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var gid=String(d.galleryId||''),S=ensureCastingSheetsV243_(),names=spModelNamesV284_(gid),titles={};
  specialRowsV179_(S.c).forEach(function(r){titles[String(r[0])]=String(r[3]||'');});
  return {success:true,reviews:specialRowsV179_(spRevSheetV284_()).filter(function(r){return String(r[1])===gid;}).map(function(r){return {id:String(r[0]),model:names[String(r[3])]||'Modelo',author:String(r[4]),role:String(r[5]),wa:String(r[6]),stars:Number(r[7]),text:String(r[8]),state:String(r[9]),guest:String(r[11])==='SI',casting:titles[String(r[2])]||''};}).reverse()};
}
function moderateReviewV284_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var sh=spRevSheetV284_(),rows=specialRowsV179_(sh),op=String(d.op||'').toUpperCase();
  for(var i=0;i<rows.length;i++){if(String(rows[i][0])===String(d.id)){
    if(op==='BORRAR'){sh.deleteRow(i+2);return {success:true,deleted:true};}
    if(op!=='APROBADA'&&op!=='OCULTA')throw new Error('Operación inválida.');
    sh.getRange(i+2,10).setValue(op);return {success:true,state:op};}}
  throw new Error('Reseña no encontrada.');
}

function reviewsSummaryV285_(d){
  var m={},c={};spApprovedV284_(String(d.galleryId||'')).forEach(function(r){var p=String(r[3]);c[p]=c[p]||{s:0,n:0};c[p].s+=Number(r[7])||0;c[p].n++;});
  Object.keys(c).forEach(function(p){m[p]={avg:Math.round(c[p].s/c[p].n*10)/10,count:c[p].n};});
  return {success:true,map:m};
}

function saveServicesV286_(d){
  if(String(d.pin||'')!=='3233')throw new Error('PIN inválido');
  var t=String(d.text||'').slice(0,8000);PropertiesService.getScriptProperties().setProperty("SP_SERVICES_V286",t);return {success:true};
}

/* V287 · link compartible del composite (clave de lectura propia, distinta del token de edición) */
function modelShareV287_(d){
  var gid=String(d.galleryId||''),pid=String(d.pid||'');
  if(!spModelAuthV243_(gid,pid,String(d.token||'')))throw new Error('No pudimos reconocerte.');
  var m=spUsersMapV243_(gid)[pid],sh=ensureSpecialGallerySchemaV184_().u;spEnsureColsV239_(sh,28);
  var k=String(m.u[27]||'');if(!k){k=Utilities.getUuid().replace(/-/g,'').slice(0,16);sh.getRange(m.row,28).setValue(k);}
  return {success:true,key:k};
}
function sharedModelV287_(d){
  var gid=String(d.galleryId||''),pid=String(d.pid||''),key=String(d.key||''),m=spUsersMapV243_(gid)[pid];
  if(!m||!key||String(m.u[27]||'')!==key)throw new Error('Este link ya no está disponible.');
  var mo=spModelObjV242_(m.u),files=[];
  specialRowsV179_(ensureSpecialGallerySchemaV184_().p).forEach(function(r){
    if(String(r[1])!==gid||String(r[3])!==pid||!r[7])return;
    var st=String(r[12]||'PUBLICADA').toUpperCase();if(st==='OCULTA'||st==='PENDIENTE')return;files.push(String(r[7]));});
  if(!files.length)throw new Error('Este link ya no está disponible.');
  return {success:true,name:String(m.u[3]||''),instagram:String(m.u[4]||''),certified:!!mo.tomauno,
    model:{age:mo.age,height:mo.height,bust:mo.bust,waist:mo.waist,hip:mo.hip,locality:mo.locality,province:String(m.u[25]||''),agency:mo.agency},files:files.slice(0,5),comp:String(m.u[28]||'')};
}

/* V288 · modelos nuevas: las registradas en los últimos 7 días (hasta 20) con al menos una foto publicada */
function newFacesV288_(d){
  var gid=String(d.galleryId||''),days=(d.days===undefined||d.days==='')?7:Number(d.days),cut=Date.now()-days*86400000;
  var sc=ensureSpecialGallerySchemaV184_(),first={};
  specialRowsV179_(sc.p).forEach(function(r){
    if(String(r[1])!==gid||!r[7])return;var st=String(r[12]||'PUBLICADA').toUpperCase();if(st==='OCULTA'||st==='PENDIENTE')return;
    var k=String(r[3]);if(!first[k])first[k]=String(r[7]);});
  var out=[];
  specialRowsV179_(sc.u).forEach(function(u){
    if(String(u[1])!==gid)return;var t=u[2]?new Date(u[2]).getTime():0;if(!t||t<cut)return;
    var pid=String(u[0]);if(!first[pid])return;var mo=spModelObjV242_(u);
    out.push({pid:pid,name:String(u[3]||''),age:mo.age,locality:mo.locality,bio:String(mo.bio||'').slice(0,160),file:first[pid],t:t});});
  out.sort(function(a,b){return b.t-a.t;});
  return {success:true,list:out.slice(0,20).map(function(x){delete x.t;return x;})};
}

/* V289 · imagen del composite (la genera el navegador de la modelo; acá se guarda y se comparte por link) */
function saveCompositeV289_(d){
  var gid=String(d.galleryId||''),pid=String(d.pid||'');
  if(!spModelAuthV243_(gid,pid,String(d.token||'')))throw new Error('No pudimos reconocerte.');
  var m=String(d.imageData||'').match(/^data:(image\/jpeg);base64,(.+)$/);if(!m)throw new Error('La imagen del composite no es válida.');
  var bytes=Utilities.base64Decode(m[2]);if(bytes.length>4*1024*1024)throw new Error('La imagen pesa demasiado.');
  var hit=specialGalleryAnyRowV189_(gid);if(!hit)throw new Error('Galería no encontrada.');
  var um=spUsersMapV243_(gid)[pid],sh=ensureSpecialGallerySchemaV184_().u;spEnsureColsV239_(sh,29);
  var parent=DriveApp.getFolderById(String(hit.r[4])),it=parent.getFoldersByName('_composites'),sub=it.hasNext()?it.next():parent.createFolder('_composites');
  var f=sub.createFile(Utilities.newBlob(bytes,'image/jpeg','composite_'+pid+'.jpg'));try{f.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);}catch(e){}
  spTrashFileV244_(String(um.u[28]||''));sh.getRange(um.row,29).setValue(f.getId());
  var k=String(um.u[27]||'');if(!k){k=Utilities.getUuid().replace(/-/g,'').slice(0,16);sh.getRange(um.row,28).setValue(k);}
  return {success:true,key:k};
}

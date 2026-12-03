package dressUp
{
   import data.ClothesData;
   import flash.display.Bitmap;
   import flash.display.BitmapData;
   import flash.display.DisplayObject;
   import flash.display.DisplayObjectContainer;
   import flash.display.Sprite;
   import flash.events.MouseEvent;
   import flash.filters.GlowFilter;
   import flash.geom.Matrix;
   import flash.geom.Point;
   import flash.geom.Rectangle;
   import flash.utils.Dictionary;
   import misc.Utils;
   import nudeModel.SkinManager;
   
   public class DressUpView
   {
      
      private var _renderDic:Dictionary;
      
      private var _skinContainer:Sprite;
      
      internal var _faceContainer:Sprite;
      
      internal var _backHairContainer:Sprite;
      
      private var _cacheHands:Dictionary;
      
      private var _skins:SkinManager;
      
      private var _dragTrack:Array;
      
      private var _dragPose:Boolean;
      
      private var _shadowBmp:Bitmap;
      
      private var _model:DressUpModel;
      
      private var _hilightFilter:Array;
      
      private var _hilightType:String;
      
      public function DressUpView(param1:DressUpModel, param2:SkinManager)
      {
         super();
         this._model = param1;
         this._skins = param2;
         this._skinContainer = this._skins.getSkinIns();
         this._hilightFilter = [new GlowFilter(11351198,1,2,2,2),new GlowFilter(16777215,1,6,6,5),new GlowFilter(11351198,1,5,5,2)];
         this._hilightType = null;
         this._cacheHands = new Dictionary();
         this._dragTrack = [new Point(0,0),new Point(0,0)];
         this._dragPose = false;
         this.initRender();
         this.updatePosition();
      }
      
      public function destroy() : void
      {
         var _loc1_:LayerRender = null;
         var _loc2_:* = undefined;
         if(this._skinContainer != null && this._renderDic != null)
         {
            _loc1_ = null;
            for(_loc2_ in this._renderDic)
            {
               _loc1_ = this._renderDic[_loc2_] as LayerRender;
               if(_loc1_ != null)
               {
                  _loc1_.destroy();
                  this._skinContainer.removeChild(_loc1_);
               }
            }
         }
         Utils.clearMap(this._renderDic);
         this._renderDic = null;
         this._skinContainer = null;
         this._backHairContainer = null;
         this._hilightFilter = null;
         this._hilightType = null;
      }
      
      public function updatePosition() : void
      {
         var _loc1_:LayerRender = null;
         var _loc2_:Sprite = null;
         for each(_loc1_ in this._renderDic)
         {
            _loc1_.updatePosition();
         }
         _loc2_ = this._skins.getSkin(SkinManager.HEAD_SKIN);
         if(_loc2_ != null)
         {
            this._faceContainer.x = _loc2_.x;
            this._faceContainer.y = _loc2_.y;
            this._faceContainer.rotation = _loc2_.rotation;
            this._backHairContainer.x = _loc2_.x;
            this._backHairContainer.y = _loc2_.y;
            this._backHairContainer.rotation = _loc2_.rotation;
         }
      }
      
      public function updateLayer() : void
      {
         var _loc1_:LayerRender = null;
         _loc1_ = this.getRenderByLayerName(DressUpModel.ARM_LEFT_UP_LAYER);
         this._skinContainer.removeChild(_loc1_);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.ARM_LEFT_UP_LAYER) + 1);
         _loc1_ = this.getRenderByLayerName(DressUpModel.ARM_LEFT_DOWN_LAYER);
         this._skinContainer.removeChild(_loc1_);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.ARM_LEFT_DOWN_LAYER) + 1);
         _loc1_ = this.getRenderByLayerName(DressUpModel.ARM_RIGHT_UP_LAYER);
         this._skinContainer.removeChild(_loc1_);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.ARM_RIGHT_UP_LAYER) + 1);
         _loc1_ = this.getRenderByLayerName(DressUpModel.ARM_RIGHT_DOWN_LAYER);
         this._skinContainer.removeChild(_loc1_);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.ARM_RIGHT_DOWN_LAYER) + 1);
      }
      
      public function dressUp(param1:ClothesData) : void
      {
         var _loc2_:Sprite = param1.content;
         if(_loc2_ == null)
         {
            return;
         }
         var _loc3_:DisplayObject = null;
         var _loc4_:String = "";
         var _loc5_:LayerRender = null;
         if(param1.clothesType == DressUpModel.BACK_HAIR)
         {
            _loc4_ = "p5250";
            _loc5_ = this.getRenderByPartName(_loc4_);
            if(_loc5_ != null)
            {
               param1.ClothesList.push(_loc4_);
               _loc5_.addClothes(_loc4_,param1.content);
            }
         }
         else
         {
            while(_loc2_.numChildren > 0)
            {
               _loc3_ = _loc2_.getChildAt(0);
               _loc2_.removeChild(_loc3_);
               if(_loc3_ is Sprite)
               {
                  _loc4_ = _loc3_.name;
                  if(_loc4_.indexOf("p") == 0)
                  {
                     _loc5_ = this.getRenderByPartName(_loc4_);
                     if(_loc5_ != null)
                     {
                        param1.ClothesList.push(_loc4_);
                        _loc5_.addClothes(_loc4_,_loc3_ as Sprite);
                     }
                  }
               }
            }
         }
      }
      
      public function dressUpDefaultHand(param1:ClothesData, param2:String) : Boolean
      {
         var _loc3_:Sprite = param1.content;
         if(_loc3_ == null)
         {
            return false;
         }
         var _loc4_:LayerRender = null;
         _loc4_ = this.getRenderByPartName(param2);
         if(_loc4_ != null)
         {
            param1.ClothesList.push(param2);
            _loc4_.addClothes(param2,_loc3_);
            return true;
         }
         return false;
      }
      
      public function removeClothes(param1:ClothesData) : void
      {
         var _loc2_:LayerRender = null;
         var _loc4_:String = null;
         var _loc3_:Array = param1.ClothesList;
         for each(_loc4_ in _loc3_)
         {
            _loc2_ = this.getRenderByPartName(_loc4_);
            if(_loc2_ != null)
            {
               _loc2_.removeClothes(_loc4_);
            }
         }
         _loc3_.splice(0);
      }
      
      internal function getRenderByPartName(param1:String) : LayerRender
      {
         var _loc2_:String = DressUpModel.getRenderNameByPart(param1);
         return this.getRenderByLayerName(_loc2_);
      }
      
      internal function getRenderByLayerName(param1:String) : LayerRender
      {
         return this._renderDic[param1];
      }
      
      internal function registerListeners(param1:Boolean) : void
      {
         if(this._skinContainer == null)
         {
            return;
         }
         if(param1 == true)
         {
            if(DressUpManager._hilightBody == true)
            {
               this._skinContainer.addEventListener(MouseEvent.MOUSE_UP,this.__onMouseUp);
               this._skinContainer.addEventListener(MouseEvent.MOUSE_MOVE,this.__onMouseMove);
            }
            else
            {
               this._skinContainer.addEventListener(MouseEvent.MOUSE_DOWN,this.__onMouseDown);
            }
            this._skinContainer.addEventListener(MouseEvent.MOUSE_OVER,this.__onMouseOver);
            this._skinContainer.addEventListener(MouseEvent.MOUSE_OUT,this.__onMouseOut);
         }
         else
         {
            if(DressUpManager._hilightBody == true)
            {
               this._skinContainer.removeEventListener(MouseEvent.MOUSE_UP,this.__onMouseUp);
               this._skinContainer.removeEventListener(MouseEvent.MOUSE_MOVE,this.__onMouseMove);
            }
            else
            {
               this._skinContainer.removeEventListener(MouseEvent.MOUSE_DOWN,this.__onMouseDown);
            }
            this._skinContainer.removeEventListener(MouseEvent.MOUSE_OVER,this.__onMouseOver);
            this._skinContainer.removeEventListener(MouseEvent.MOUSE_OUT,this.__onMouseOut);
            this.cascadeShadow(true);
         }
      }
      
      internal function updateBackHair(param1:Sprite) : void
      {
         var _loc2_:LayerRender = this.getRenderByLayerName(DressUpModel.BACK_LAYER);
         if(_loc2_ != null)
         {
            _loc2_.removeClothes("p5250");
         }
         if(param1 == null)
         {
            return;
         }
         var _loc3_:ClothesData = new ClothesData("BackHair",DressUpModel.BACK_HAIR);
         _loc3_.content = param1;
         this.dressUp(_loc3_);
      }
      
      internal function getDefaultHandContent(param1:Boolean, param2:Boolean) : Sprite
      {
         if(param1 == true)
         {
            if(param2 == true)
            {
               if(this._cacheHands["default_male_left"] == undefined)
               {
                  this._cacheHands["default_male_left"] = new DefaultBoneMaleLeftHand();
               }
               return this._cacheHands["default_male_left"];
            }
            if(this._cacheHands["default_male_right"] == undefined)
            {
               this._cacheHands["default_male_right"] = new DefaultBoneMaleRightHand();
            }
            return this._cacheHands["default_male_right"];
         }
         if(param2 == true)
         {
            if(this._cacheHands["default_female_left"] == undefined)
            {
               this._cacheHands["default_female_left"] = new DefaultBoneFemaleLeftHand();
            }
            return this._cacheHands["default_female_left"];
         }
         if(this._cacheHands["default_female_right"] == undefined)
         {
            this._cacheHands["default_female_right"] = new DefaultBoneFemaleRightHand();
         }
         return this._cacheHands["default_female_right"];
      }
      
      internal function notifyPosition() : void
      {
         var _loc1_:Array = [];
         var _loc2_:Sprite = this._skins.getSkin(SkinManager.NECK_SKIN);
         _loc1_.push(new Point((_loc2_.x - this._dragTrack[0].x) * 0.5,(_loc2_.y - this._dragTrack[0].y) * 0.5));
         this._dragTrack[0].x = _loc2_.x;
         this._dragTrack[0].y = _loc2_.y;
         _loc2_ = this._skins.getSkin(SkinManager.CHEST_SKIN);
         _loc1_.push(new Point((_loc2_.x - this._dragTrack[1].x) * 0.5,(_loc2_.y - this._dragTrack[1].y) * 0.5));
         this._dragTrack[1].x = _loc2_.x;
         this._dragTrack[1].y = _loc2_.y;
         if(DressUpManager._api != null)
         {
            DressUpManager._api.boneMoved(_loc1_);
         }
      }
      
      internal function recordPosition(param1:Boolean) : Array
      {
         var _loc2_:Sprite = this._skins.getSkin(SkinManager.NECK_SKIN);
         this._dragTrack[0] = new Point(_loc2_.x,_loc2_.y);
         _loc2_ = this._skins.getSkin(SkinManager.CHEST_SKIN);
         this._dragTrack[1] = new Point(_loc2_.x,_loc2_.y);
         if(param1 == true)
         {
            this._dragTrack[0] = this._skinContainer.localToGlobal(this._dragTrack[0]);
            this._dragTrack[1] = this._skinContainer.localToGlobal(this._dragTrack[1]);
         }
         return this._dragTrack;
      }
      
      private function initRender() : void
      {
         var _loc1_:LayerRender = null;
         this._renderDic = new Dictionary();
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,0);
         this._renderDic[DressUpModel.BACK_LAYER] = _loc1_;
         this._backHairContainer = new Sprite();
         this._backHairContainer.name = "back_hair_layer";
         this._backHairContainer.mouseChildren = false;
         this._backHairContainer.mouseEnabled = false;
         this._skinContainer.addChildAt(this._backHairContainer,1);
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.ARM_RIGHT_UP_LAYER) + 1);
         this._renderDic[DressUpModel.ARM_RIGHT_UP_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.ARM_RIGHT_DOWN_LAYER) + 1);
         this._renderDic[DressUpModel.ARM_RIGHT_DOWN_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.ARM_LEFT_UP_LAYER) + 1);
         this._renderDic[DressUpModel.ARM_LEFT_UP_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.ARM_LEFT_DOWN_LAYER) + 1);
         this._renderDic[DressUpModel.ARM_LEFT_DOWN_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.TRUNK_LAYER) + 1);
         this._renderDic[DressUpModel.TRUNK_DOWN_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.TRUNK_LAYER) + 2);
         this._renderDic[DressUpModel.BUTTOCKS_DOWN_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.LEG_RIGHT_LAYER) + 1);
         this._renderDic[DressUpModel.LEG_RIGHT_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.LEG_LEFT_LAYER) + 1);
         this._renderDic[DressUpModel.LEG_LEFT_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.LEG_LEFT_LAYER) + 2);
         this._renderDic[DressUpModel.BUTTOCKS_UP_LAYER] = _loc1_;
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.LEG_LEFT_LAYER) + 3);
         this._renderDic[DressUpModel.TRUNK_UP_LAYER] = _loc1_;
         this._faceContainer = new Sprite();
         this._faceContainer.name = "face_layer";
         this._faceContainer.mouseChildren = false;
         this._faceContainer.mouseEnabled = false;
         this._skinContainer.addChildAt(this._faceContainer,this._skins.getLayerIndex(SkinManager.HEAD_LAYER) + 1);
         _loc1_ = new LayerRender(this._skins);
         this._skinContainer.addChildAt(_loc1_,this._skins.getLayerIndex(SkinManager.HEAD_LAYER) + 2);
         this._renderDic[DressUpModel.FRONT_LAYER] = _loc1_;
      }
      
      private function __onMouseDown(param1:MouseEvent) : void
      {
         var _loc2_:Boolean = DressUpManager._hilightBody;
         if(_loc2_ == false)
         {
            this._skinContainer.stage.addEventListener(MouseEvent.MOUSE_MOVE,this.__onMouseMove);
            this._skinContainer.stage.addEventListener(MouseEvent.MOUSE_UP,this.__onMouseUp);
            this.recordPosition(false);
            this._dragPose = true;
            this.cascadeShadow(false);
         }
         else
         {
            this._dragPose = false;
         }
      }
      
      private function __onMouseMove(param1:MouseEvent) : void
      {
         var _loc2_:String = null;
         var _loc3_:String = null;
         var _loc4_:Boolean = false;
         if(DressUpManager._hilightBody == true)
         {
            _loc2_ = this.testHitClothes(param1.stageX,param1.stageY);
            if(_loc2_ != null)
            {
               _loc3_ = this._hilightType;
               this.hilightWhole(_loc2_);
               _loc4_ = false;
               if(_loc2_ == DressUpModel.CLOTHES_UP || _loc2_ == DressUpModel.CLOTHES_DOWN)
               {
                  _loc4_ = DressUpModel.testSuit(this._model.nowClothesData);
                  if(_loc4_)
                  {
                     this.hilightWhole(_loc2_ == DressUpModel.CLOTHES_UP ? DressUpModel.CLOTHES_DOWN : DressUpModel.CLOTHES_UP,false);
                  }
               }
               if(_loc3_ != this._hilightType)
               {
                  if(_loc4_)
                  {
                     DressUpManager._api.setBoneTips(true,448406);
                  }
                  else if(this._hilightType == DressUpModel.CLOTHES_UP)
                  {
                     DressUpManager._api.setBoneTips(true,448);
                  }
                  else if(this._hilightType == DressUpModel.CLOTHES_DOWN)
                  {
                     DressUpManager._api.setBoneTips(true,406);
                  }
                  else if(this._hilightType == DressUpModel.SOCKS)
                  {
                     DressUpManager._api.setBoneTips(true,412);
                  }
                  else if(this._hilightType == DressUpModel.SHOES)
                  {
                     DressUpManager._api.setBoneTips(true,427);
                  }
               }
            }
            else
            {
               DressUpManager._api.setBoneTips(false,0);
               this.resetHilights();
            }
         }
         else
         {
            this.updatePosition();
            this.notifyPosition();
         }
      }
      
      private function __onMouseUp(param1:MouseEvent) : void
      {
         var _loc3_:String = null;
         var _loc4_:Boolean = false;
         var _loc2_:Boolean = DressUpManager._hilightBody;
         if(_loc2_ == true)
         {
            _loc3_ = this.testHitClothes(param1.stageX,param1.stageY);
            _loc4_ = false;
            if(_loc3_ == DressUpModel.CLOTHES_UP || _loc3_ == DressUpModel.CLOTHES_DOWN)
            {
               _loc4_ = DressUpModel.testSuit(this._model.nowClothesData);
            }
            if(_loc4_)
            {
               DressUpManager._api.gotoPage(448406);
            }
            else if(_loc3_ == DressUpModel.CLOTHES_UP)
            {
               DressUpManager._api.gotoPage(448);
            }
            else if(_loc3_ == DressUpModel.CLOTHES_DOWN)
            {
               DressUpManager._api.gotoPage(406);
            }
            else if(_loc3_ == DressUpModel.SOCKS)
            {
               DressUpManager._api.gotoPage(412);
            }
            else if(_loc3_ == DressUpModel.SHOES)
            {
               DressUpManager._api.gotoPage(427);
            }
         }
         else
         {
            this._skinContainer.stage.removeEventListener(MouseEvent.MOUSE_MOVE,this.__onMouseMove);
            this._skinContainer.stage.removeEventListener(MouseEvent.MOUSE_UP,this.__onMouseUp);
            if(this._dragPose == true)
            {
               this.resetHilights();
               this._dragPose = false;
               this.cascadeShadow(true);
            }
         }
      }
      
      private function __onMouseOver(param1:MouseEvent) : void
      {
         var _loc3_:DisplayObject = null;
         var _loc2_:Boolean = DressUpManager._hilightBody;
         if(_loc2_ == false)
         {
            if(this._dragPose == false)
            {
               this.cascadeShadow(false);
               _loc3_ = param1.target as DisplayObject;
               this.hilightBodyPart(_loc3_,true);
            }
         }
      }
      
      private function __onMouseOut(param1:MouseEvent) : void
      {
         var _loc3_:DisplayObject = null;
         var _loc2_:Boolean = DressUpManager._hilightBody;
         if(_loc2_ == true)
         {
            this.resetHilights();
         }
         else if(this._dragPose == false)
         {
            _loc3_ = param1.target as DisplayObject;
            this.hilightBodyPart(_loc3_,false);
         }
      }
      
      private function hilightBodyPart(param1:DisplayObject, param2:Boolean) : void
      {
         var _loc3_:String = null;
         var _loc4_:LayerRender = null;
         var _loc5_:Sprite = null;
         var _loc6_:Array = null;
         var _loc7_:Object = null;
         if(param1 != this._skinContainer && param1 != null)
         {
            _loc3_ = param1.name;
            _loc4_ = null;
            _loc5_ = null;
            _loc6_ = null;
            _loc7_ = param2 ? this._hilightFilter : null;
            if(_loc3_.indexOf("Head") >= 0)
            {
               this._faceContainer.filters = param2 ? this._hilightFilter : null;
               this._backHairContainer.filters = param2 ? this._hilightFilter : null;
            }
            else if(_loc3_.indexOf("ArmLeftDown") >= 0 || _loc3_.indexOf("HandLeft") >= 0 || _loc3_.indexOf("ArmLeftUp") >= 0)
            {
               _loc4_ = this._renderDic[DressUpModel.ARM_LEFT_UP_LAYER];
               _loc4_.hilight(_loc7_);
               _loc6_ = _loc4_.coveredSkins;
               _loc4_ = this._renderDic[DressUpModel.ARM_LEFT_DOWN_LAYER];
               _loc4_.hilight(_loc7_);
               _loc6_.concat(_loc4_.coveredSkins);
               this._skins.hilightSkin(_loc6_,_loc7_,SkinManager.HAND_LEFT_SKIN);
            }
            else if(_loc3_.indexOf("ArmRightDown") >= 0 || _loc3_.indexOf("HandRight") >= 0 || _loc3_.indexOf("ArmRightUp") >= 0)
            {
               _loc4_ = this._renderDic[DressUpModel.ARM_RIGHT_UP_LAYER];
               _loc4_.hilight(_loc7_);
               _loc6_ = _loc4_.coveredSkins;
               _loc4_ = this._renderDic[DressUpModel.ARM_RIGHT_DOWN_LAYER];
               _loc4_.hilight(_loc7_);
               _loc6_.concat(_loc4_.coveredSkins);
               this._skins.hilightSkin(_loc6_,_loc7_,SkinManager.HAND_RIGHT_SKIN);
            }
            else if(_loc3_.indexOf("LegRight") >= 0 || _loc3_.indexOf("FootRight") >= 0)
            {
               _loc4_ = this._renderDic[DressUpModel.LEG_RIGHT_LAYER];
               _loc4_.hilight(_loc7_);
               _loc6_ = _loc4_.coveredSkins;
               this._skins.hilightSkin(_loc6_,_loc7_);
            }
            else if(_loc3_.indexOf("LegLeft") >= 0 || _loc3_.indexOf("FootLeft") >= 0)
            {
               _loc4_ = this._renderDic[DressUpModel.LEG_LEFT_LAYER];
               _loc4_.hilight(_loc7_);
               _loc6_ = _loc4_.coveredSkins;
               this._skins.hilightSkin(_loc6_,_loc7_);
            }
         }
      }
      
      private function testHitClothes(param1:Number, param2:Number) : String
      {
         var _loc8_:Array = null;
         var _loc9_:Object = null;
         var _loc3_:Array = [DressUpModel.CLOTHES_UP,DressUpModel.SHOES,DressUpModel.CLOTHES_DOWN,DressUpModel.SOCKS];
         var _loc4_:LayerRender = null;
         var _loc5_:DisplayObject = null;
         var _loc6_:int = 0;
         loop0:
         while(_loc6_ < _loc3_.length)
         {
            _loc8_ = DressUpModel.getAllPartNames(_loc3_[_loc6_]);
            var _loc10_:int = 0;
            var _loc11_:* = _loc8_;
            do
            {
               for each(_loc9_ in _loc11_)
               {
               }
               _loc6_++;
               continue loop0;
            }
            while(_loc4_ = this._renderDic[_loc9_["layer"]], _loc5_ = _loc4_.getChildByName("p" + _loc9_["depth"]), !(_loc5_ != null && _loc5_.hitTestPoint(param1,param2) == true));
            return _loc3_[_loc6_];
         }
         var _loc7_:int = this._skins.hitTestBodyPart(param1,param2);
         if(_loc7_ == 0)
         {
            return DressUpModel.CLOTHES_UP;
         }
         if(_loc7_ == 1)
         {
            return DressUpModel.CLOTHES_DOWN;
         }
         if(_loc7_ == 2)
         {
            return DressUpModel.SHOES;
         }
         return null;
      }
      
      private function hilightWhole(param1:String, param2:Boolean = true) : void
      {
         var _loc5_:Object = null;
         if(param1 == null || param1 == "")
         {
            return;
         }
         if(param1 == this._hilightType)
         {
            return;
         }
         if(param2)
         {
            this.resetHilights();
         }
         var _loc3_:Array = DressUpModel.getAllPartNames(param1);
         var _loc4_:LayerRender = null;
         for each(_loc5_ in _loc3_)
         {
            _loc4_ = this._renderDic[_loc5_["layer"]];
            _loc4_.hilightPart("p" + _loc5_["depth"],this._hilightFilter);
         }
         if(param2)
         {
            this._hilightType = param1;
         }
      }
      
      private function resetHilights() : void
      {
         var _loc2_:Array = null;
         var _loc3_:Object = null;
         var _loc4_:Sprite = null;
         var _loc5_:Array = null;
         var _loc1_:LayerRender = null;
         if(DressUpManager._hilightBody == true)
         {
            _loc2_ = DressUpModel.getAllPartNames(DressUpModel.CLOTHES_UP);
            _loc2_ = _loc2_.concat(DressUpModel.getAllPartNames(DressUpModel.CLOTHES_DOWN));
            _loc2_ = _loc2_.concat(DressUpModel.getAllPartNames(DressUpModel.SOCKS));
            _loc2_ = _loc2_.concat(DressUpModel.getAllPartNames(DressUpModel.SHOES));
            for each(_loc3_ in _loc2_)
            {
               _loc1_ = this._renderDic[_loc3_["layer"]];
               _loc1_.hilightPart("p" + _loc3_["depth"],null);
            }
            this._hilightType = null;
         }
         else
         {
            _loc4_ = null;
            _loc5_ = null;
            this._faceContainer.filters = null;
            this._backHairContainer.filters = null;
            _loc1_ = this._renderDic[DressUpModel.ARM_LEFT_UP_LAYER];
            _loc1_.hilight(null);
            _loc5_ = _loc1_.coveredSkins;
            _loc1_ = this._renderDic[DressUpModel.ARM_LEFT_DOWN_LAYER];
            _loc1_.hilight(null);
            _loc5_.concat(_loc1_.coveredSkins);
            this._skins.hilightSkin(_loc5_,null,SkinManager.HAND_LEFT_SKIN);
            _loc1_ = this._renderDic[DressUpModel.ARM_RIGHT_UP_LAYER];
            _loc1_.hilight(null);
            _loc5_ = _loc1_.coveredSkins;
            _loc1_ = this._renderDic[DressUpModel.ARM_RIGHT_DOWN_LAYER];
            _loc1_.hilight(null);
            _loc5_.concat(_loc1_.coveredSkins);
            this._skins.hilightSkin(_loc5_,null,SkinManager.HAND_RIGHT_SKIN);
            _loc1_ = this._renderDic[DressUpModel.LEG_RIGHT_LAYER];
            _loc1_.hilight(null);
            _loc5_ = _loc1_.coveredSkins;
            this._skins.hilightSkin(_loc5_,null);
            _loc1_ = this._renderDic[DressUpModel.LEG_LEFT_LAYER];
            _loc1_.hilight(null);
            _loc5_ = _loc1_.coveredSkins;
            this._skins.hilightSkin(_loc5_,null);
         }
      }
      
      internal function cascadeShadow(param1:Boolean) : void
      {
         var _loc7_:int = 0;
         var _loc2_:DisplayObjectContainer = this._skinContainer.parent;
         if(param1 == true)
         {
            if(this._shadowBmp != null && this._shadowBmp.bitmapData != null)
            {
               this._shadowBmp.bitmapData.dispose();
               this._shadowBmp.bitmapData = null;
               if(_loc2_.contains(this._shadowBmp) == true)
               {
                  _loc2_.removeChild(this._shadowBmp);
               }
            }
            return;
         }
         var _loc3_:BitmapData = null;
         var _loc4_:Number = _loc2_.stage.stageWidth;
         var _loc5_:Number = _loc2_.stage.stageHeight;
         if(this._shadowBmp == null)
         {
            this._shadowBmp = new Bitmap(null,"auto",true);
            this._shadowBmp.alpha = 0.55;
         }
         _loc3_ = this._shadowBmp.bitmapData;
         if(_loc3_ == null)
         {
            _loc3_ = new BitmapData(_loc4_,_loc5_,true,268435455);
         }
         else if(_loc3_.width != 0 && _loc3_.height != 0)
         {
            return;
         }
         var _loc6_:Rectangle = this._skinContainer.getBounds(_loc2_);
         _loc3_.draw(this._skinContainer,new Matrix(1,0,0,1,-_loc6_.left,-_loc6_.top),null,null,null,true);
         this._shadowBmp.bitmapData = _loc3_;
         this._shadowBmp.x = _loc6_.left;
         this._shadowBmp.y = _loc6_.top;
         if(this._shadowBmp.parent == null)
         {
            _loc7_ = _loc2_.getChildIndex(this._skinContainer);
            _loc2_.addChildAt(this._shadowBmp,Math.max(0,_loc7_ - 1));
         }
      }
   }
}


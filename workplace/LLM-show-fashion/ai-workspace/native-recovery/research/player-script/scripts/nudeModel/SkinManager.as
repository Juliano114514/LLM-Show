package nudeModel
{
   import flash.display.DisplayObject;
   import flash.display.Sprite;
   import flash.utils.Dictionary;
   import misc.Utils;
   
   public class SkinManager
   {
      
      private static var _instance:SkinManager;
      
      public static const HEAD_LAYER:String = "1";
      
      public static const TRUNK_LAYER:String = "2";
      
      public static const ARM_LEFT_UP_LAYER:String = "3";
      
      public static const ARM_LEFT_DOWN_LAYER:String = "4";
      
      public static const ARM_RIGHT_UP_LAYER:String = "5";
      
      public static const ARM_RIGHT_DOWN_LAYER:String = "6";
      
      public static const LEG_LEFT_LAYER:String = "7";
      
      public static const LEG_RIGHT_LAYER:String = "8";
      
      public static const HEAD_SKIN:String = "1";
      
      public static const NECK_SKIN:String = "2";
      
      public static const CHEST_SKIN:String = "3";
      
      public static const ABDOMEN_SKIN:String = "4";
      
      public static const BUTTOCKS_SKIN:String = "5";
      
      public static const ARM_LEFT_UP_SKIN:String = "6";
      
      public static const ARM_LEFT_DOWN_SKIN:String = "7";
      
      public static const HAND_LEFT_SKIN:String = "8";
      
      public static const ARM_RIGHT_UP_SKIN:String = "9";
      
      public static const ARM_RIGHT_DOWN_SKIN:String = "10";
      
      public static const HAND_RIGHT_SKIN:String = "11";
      
      public static const LEG_LEFT_UP_SKIN:String = "12";
      
      public static const LEG_LEFT_DOWN_SKIN:String = "13";
      
      public static const FOOT_LEFT_SKIN:String = "14";
      
      public static const LEG_RIGHT_UP_SKIN:String = "15";
      
      public static const LEG_RIGHT_DOWN_SKIN:String = "16";
      
      public static const FOOT_RIGHT_SKIN:String = "17";
      
      private var _skinContainer:Sprite;
      
      private var _skinDic:Dictionary;
      
      private var _layerDic:Dictionary;
      
      private var _leftUpUpper:Boolean;
      
      private var _leftDownUpper:Boolean;
      
      private var _rightUpUpper:Boolean;
      
      private var _rightDownUpper:Boolean;
      
      public function SkinManager()
      {
         super();
      }
      
      public function init(param1:Sprite) : void
      {
         this._skinContainer = param1;
         this.disableChildren();
         this.initSkinLayer();
         this._leftUpUpper = this._leftDownUpper = this._rightUpUpper = this._rightDownUpper = false;
      }
      
      public function destroy() : void
      {
         var _loc2_:* = undefined;
         var _loc1_:Sprite = null;
         for(_loc2_ in this._layerDic)
         {
            _loc1_ = this._layerDic[_loc2_] as Sprite;
            if(_loc1_ != null)
            {
               while(_loc1_.numChildren > 0)
               {
                  _loc1_.removeChildAt(0);
               }
            }
         }
         if(this._skinContainer != null)
         {
            while(this._skinContainer.numChildren > 0)
            {
               this._skinContainer.removeChildAt(0);
            }
            this._skinContainer = null;
         }
         Utils.clearMap(this._skinDic);
         this._skinDic = null;
         Utils.clearMap(this._layerDic);
         this._layerDic = null;
      }
      
      private function disableChildren() : void
      {
         var _loc1_:Sprite = null;
         var _loc2_:int = 0;
         while(_loc2_ < this._skinContainer.numChildren)
         {
            _loc1_ = this._skinContainer.getChildAt(_loc2_) as Sprite;
            _loc1_.mouseChildren = false;
            _loc2_++;
         }
      }
      
      private function initSkinLayer() : void
      {
         var _loc9_:Sprite = null;
         var _loc10_:String = null;
         this._skinDic = new Dictionary();
         this._layerDic = new Dictionary();
         var _loc1_:Sprite = new Sprite();
         var _loc2_:Sprite = new Sprite();
         var _loc3_:Sprite = new Sprite();
         var _loc4_:Sprite = new Sprite();
         var _loc5_:Sprite = new Sprite();
         var _loc6_:Sprite = new Sprite();
         var _loc7_:Sprite = new Sprite();
         var _loc8_:Sprite = new Sprite();
         this._layerDic[HEAD_LAYER] = _loc1_;
         this._layerDic[TRUNK_LAYER] = _loc2_;
         this._layerDic[ARM_LEFT_UP_LAYER] = _loc3_;
         this._layerDic[ARM_LEFT_DOWN_LAYER] = _loc4_;
         this._layerDic[ARM_RIGHT_UP_LAYER] = _loc5_;
         this._layerDic[ARM_RIGHT_DOWN_LAYER] = _loc6_;
         this._layerDic[LEG_LEFT_LAYER] = _loc7_;
         this._layerDic[LEG_RIGHT_LAYER] = _loc8_;
         while(this._skinContainer.numChildren > 0)
         {
            _loc9_ = this._skinContainer.getChildAt(0) as Sprite;
            _loc10_ = _loc9_.name;
            this._skinContainer.removeChildAt(0);
            if(_loc10_.indexOf("Head") >= 0)
            {
               _loc1_.addChild(_loc9_);
               this._skinDic[HEAD_SKIN] = _loc9_;
            }
            else if(_loc10_.indexOf("ArmLeftDown") >= 0 || _loc10_.indexOf("HandLeft") >= 0)
            {
               _loc4_.addChild(_loc9_);
               if(_loc10_.indexOf("ArmLeftDown") >= 0)
               {
                  this._skinDic[ARM_LEFT_DOWN_SKIN] = _loc9_;
               }
               else
               {
                  this._skinDic[HAND_LEFT_SKIN] = _loc9_;
               }
            }
            else if(_loc10_.indexOf("ArmLeftUp") >= 0)
            {
               _loc3_.addChild(_loc9_);
               this._skinDic[ARM_LEFT_UP_SKIN] = _loc9_;
            }
            else if(_loc10_.indexOf("ArmRightDown") >= 0 || _loc10_.indexOf("HandRight") >= 0)
            {
               _loc6_.addChild(_loc9_);
               if(_loc10_.indexOf("ArmRightDown") >= 0)
               {
                  this._skinDic[ARM_RIGHT_DOWN_SKIN] = _loc9_;
               }
               else
               {
                  this._skinDic[HAND_RIGHT_SKIN] = _loc9_;
               }
            }
            else if(_loc10_.indexOf("ArmRightUp") >= 0)
            {
               _loc5_.addChild(_loc9_);
               this._skinDic[ARM_RIGHT_UP_SKIN] = _loc9_;
            }
            else if(_loc10_.indexOf("LegRight") >= 0 || _loc10_.indexOf("FootRight") >= 0)
            {
               _loc8_.addChild(_loc9_);
               if(_loc10_.indexOf("LegRightUp") >= 0)
               {
                  this._skinDic[LEG_RIGHT_UP_SKIN] = _loc9_;
               }
               else if(_loc10_.indexOf("LegRightDown") >= 0)
               {
                  this._skinDic[LEG_RIGHT_DOWN_SKIN] = _loc9_;
               }
               else
               {
                  this._skinDic[FOOT_RIGHT_SKIN] = _loc9_;
               }
            }
            else if(_loc10_.indexOf("LegLeft") >= 0 || _loc10_.indexOf("FootLeft") >= 0)
            {
               _loc7_.addChild(_loc9_);
               if(_loc10_.indexOf("LegLeftUp") >= 0)
               {
                  this._skinDic[LEG_LEFT_UP_SKIN] = _loc9_;
               }
               else if(_loc10_.indexOf("LegLeftDown") >= 0)
               {
                  this._skinDic[LEG_LEFT_DOWN_SKIN] = _loc9_;
               }
               else
               {
                  this._skinDic[FOOT_LEFT_SKIN] = _loc9_;
               }
            }
            else
            {
               _loc2_.addChild(_loc9_);
               if(_loc10_.indexOf("Neck") >= 0)
               {
                  this._skinDic[NECK_SKIN] = _loc9_;
               }
               else if(_loc10_.indexOf("Chest") >= 0)
               {
                  this._skinDic[CHEST_SKIN] = _loc9_;
               }
               else if(_loc10_.indexOf("Abdomen") >= 0)
               {
                  this._skinDic[ABDOMEN_SKIN] = _loc9_;
               }
               else if(_loc10_.indexOf("Buttocks") >= 0)
               {
                  this._skinDic[BUTTOCKS_SKIN] = _loc9_;
               }
            }
         }
         this._skinContainer.addChild(_loc5_);
         this._skinContainer.addChild(_loc6_);
         this._skinContainer.addChild(_loc3_);
         this._skinContainer.addChild(_loc4_);
         this._skinContainer.addChild(_loc2_);
         this._skinContainer.addChild(_loc8_);
         this._skinContainer.addChild(_loc7_);
         this._skinContainer.addChild(_loc1_);
      }
      
      public function getSkinIns() : Sprite
      {
         return this._skinContainer;
      }
      
      public function getSkin(param1:String) : Sprite
      {
         return this._skinDic[param1];
      }
      
      public function getLayerIndex(param1:String) : int
      {
         var _loc2_:DisplayObject = this.getLayer(param1) as DisplayObject;
         if(_loc2_ != null)
         {
            return this._skinContainer.getChildIndex(_loc2_);
         }
         return -1;
      }
      
      private function getLayer(param1:String) : Sprite
      {
         if(this._layerDic != null)
         {
            return this._layerDic[param1];
         }
         return null;
      }
      
      public function changeSkinColor(param1:Sprite) : void
      {
         var _loc2_:Sprite = null;
         var _loc3_:String = null;
         var _loc4_:Sprite = null;
         for each(_loc2_ in this._skinDic)
         {
            _loc3_ = _loc2_.name;
            _loc4_ = param1.getChildByName(_loc3_) as Sprite;
            this.exchangeChildren(_loc2_,_loc4_);
         }
      }
      
      private function exchangeChildren(param1:Sprite, param2:Sprite) : void
      {
         var _loc3_:DisplayObject = null;
         while(param1.numChildren > 0)
         {
            param1.removeChildAt(0);
         }
         while(param2.numChildren > 0)
         {
            _loc3_ = param2.getChildAt(0) as DisplayObject;
            param2.removeChild(_loc3_);
            param1.addChild(_loc3_);
         }
      }
      
      public function initArm(param1:Boolean, param2:Boolean, param3:Boolean, param4:Boolean) : void
      {
         this.changeArmDepth(ARM_LEFT_UP_LAYER,param1);
         this.changeArmDepth(ARM_LEFT_DOWN_LAYER,param2);
         this.changeArmDepth(ARM_RIGHT_UP_LAYER,param3);
         this.changeArmDepth(ARM_RIGHT_DOWN_LAYER,param4);
      }
      
      public function changeArmDepth(param1:String, param2:Boolean) : void
      {
         var _loc6_:Sprite = null;
         var _loc3_:int = -1;
         var _loc4_:DisplayObject = null;
         var _loc5_:DisplayObject = null;
         if(param1 == ARM_LEFT_UP_LAYER)
         {
            if(this._leftUpUpper != param2)
            {
               this._leftUpUpper = param2;
               _loc6_ = this.getLayer(ARM_LEFT_UP_LAYER);
               this._skinContainer.removeChild(_loc6_);
               if(param2)
               {
                  if(this._leftDownUpper)
                  {
                     this._skinContainer.addChildAt(_loc6_,this.getLayerIndex(ARM_LEFT_DOWN_LAYER));
                  }
                  else
                  {
                     this._skinContainer.addChild(_loc6_);
                  }
               }
               else
               {
                  _loc3_ = -1;
                  _loc4_ = this._skinContainer.getChildByName("back_hair_layer");
                  if(_loc4_ != null)
                  {
                     _loc3_ = this._skinContainer.getChildIndex(_loc4_);
                  }
                  this._skinContainer.addChildAt(_loc6_,_loc3_ + 1);
               }
               if(this._leftDownUpper != param2)
               {
                  this._leftDownUpper = param2;
                  _loc6_ = this.getLayer(ARM_LEFT_DOWN_LAYER);
                  this._skinContainer.removeChild(_loc6_);
                  this._skinContainer.addChildAt(_loc6_,this.getLayerIndex(ARM_LEFT_UP_LAYER) + 1);
               }
            }
         }
         else if(param1 == ARM_LEFT_DOWN_LAYER)
         {
            if(this._leftDownUpper != param2)
            {
               this._leftDownUpper = param2;
               _loc6_ = this.getLayer(ARM_LEFT_DOWN_LAYER);
               this._skinContainer.removeChild(_loc6_);
               if(param2)
               {
                  this._skinContainer.addChild(_loc6_);
               }
               else
               {
                  this._skinContainer.addChildAt(_loc6_,this.getLayerIndex(ARM_LEFT_UP_LAYER) + 1);
               }
            }
         }
         else if(param1 == ARM_RIGHT_UP_LAYER)
         {
            if(this._rightUpUpper != param2)
            {
               this._rightUpUpper = param2;
               _loc6_ = this.getLayer(ARM_RIGHT_UP_LAYER);
               this._skinContainer.removeChild(_loc6_);
               if(param2)
               {
                  if(this._rightDownUpper)
                  {
                     this._skinContainer.addChildAt(_loc6_,this.getLayerIndex(ARM_RIGHT_DOWN_LAYER));
                  }
                  else
                  {
                     this._skinContainer.addChild(_loc6_);
                  }
               }
               else
               {
                  _loc3_ = -1;
                  _loc4_ = this._skinContainer.getChildByName("back_hair_layer");
                  if(_loc4_ != null)
                  {
                     _loc3_ = this._skinContainer.getChildIndex(_loc4_);
                  }
                  this._skinContainer.addChildAt(_loc6_,_loc3_ + 1);
               }
               if(this._rightDownUpper != param2)
               {
                  this._rightDownUpper = param2;
                  _loc6_ = this.getLayer(ARM_RIGHT_DOWN_LAYER);
                  this._skinContainer.removeChild(_loc6_);
                  this._skinContainer.addChildAt(_loc6_,this.getLayerIndex(ARM_RIGHT_UP_LAYER) + 1);
               }
            }
         }
         else if(param1 == ARM_RIGHT_DOWN_LAYER)
         {
            if(this._rightDownUpper != param2 && !this._rightUpUpper)
            {
               this._rightDownUpper = param2;
               _loc6_ = this.getLayer(ARM_RIGHT_DOWN_LAYER);
               this._skinContainer.removeChild(_loc6_);
               if(param2)
               {
                  this._skinContainer.addChild(_loc6_);
               }
               else
               {
                  this._skinContainer.addChildAt(_loc6_,this.getLayerIndex(ARM_RIGHT_UP_LAYER) + 1);
               }
            }
         }
      }
      
      public function hilightSkin(param1:Array, param2:Object, param3:String = null) : void
      {
         var _loc4_:Sprite = null;
         var _loc5_:Array = null;
         if(param2 is Array)
         {
            _loc5_ = param2 as Array;
         }
         else if(param2 != null)
         {
            _loc5_ = [param2];
         }
         if(param1.indexOf(ARM_LEFT_UP_SKIN) != -1 || param1.indexOf(ARM_LEFT_DOWN_SKIN) != -1 || param1.indexOf(HAND_LEFT_SKIN) != -1)
         {
            _loc4_ = this.getLayer(ARM_LEFT_UP_LAYER);
            if(_loc4_ != null)
            {
               _loc4_.filters = _loc5_;
            }
            _loc4_ = this.getLayer(ARM_LEFT_DOWN_LAYER);
            if(_loc4_ != null)
            {
               _loc4_.filters = _loc5_;
            }
         }
         else if(param1.indexOf(ARM_RIGHT_UP_SKIN) != -1 || param1.indexOf(ARM_RIGHT_DOWN_SKIN) != -1 || param1.indexOf(HAND_RIGHT_SKIN) != -1)
         {
            _loc4_ = this.getLayer(ARM_RIGHT_UP_LAYER);
            if(_loc4_ != null)
            {
               _loc4_.filters = _loc5_;
            }
            _loc4_ = this.getLayer(ARM_RIGHT_DOWN_LAYER);
            if(_loc4_ != null)
            {
               _loc4_.filters = _loc5_;
            }
         }
         else if(param1.indexOf(LEG_LEFT_UP_SKIN) != -1 || param1.indexOf(LEG_LEFT_DOWN_SKIN) != -1 || param1.indexOf(FOOT_LEFT_SKIN) != -1)
         {
            _loc4_ = this.getLayer(LEG_LEFT_LAYER);
            if(_loc4_ != null)
            {
               _loc4_.filters = _loc5_;
            }
         }
         else if(param1.indexOf(LEG_RIGHT_UP_SKIN) != -1 || param1.indexOf(LEG_RIGHT_DOWN_SKIN) != -1 || param1.indexOf(FOOT_RIGHT_SKIN) != -1)
         {
            _loc4_ = this.getLayer(LEG_RIGHT_LAYER);
            if(_loc4_ != null)
            {
               _loc4_.filters = _loc5_;
            }
         }
         if((param1 == null || param1.length == 0) && param3 != null)
         {
            if(param3 == HAND_LEFT_SKIN)
            {
               _loc4_ = this.getLayer(ARM_LEFT_UP_LAYER);
               if(_loc4_ != null)
               {
                  _loc4_.filters = _loc5_;
               }
               _loc4_ = this.getLayer(ARM_LEFT_DOWN_LAYER);
               if(_loc4_ != null)
               {
                  _loc4_.filters = _loc5_;
               }
            }
            else if(param3 == HAND_RIGHT_SKIN)
            {
               _loc4_ = this.getLayer(ARM_RIGHT_UP_LAYER);
               if(_loc4_ != null)
               {
                  _loc4_.filters = _loc5_;
               }
               _loc4_ = this.getLayer(ARM_RIGHT_DOWN_LAYER);
               if(_loc4_ != null)
               {
                  _loc4_.filters = _loc5_;
               }
            }
         }
      }
      
      public function hitTestBodyPart(param1:Number, param2:Number) : int
      {
         var _loc3_:Sprite = null;
         _loc3_ = this.getLayer(ARM_LEFT_UP_LAYER);
         if(_loc3_.hitTestPoint(param1,param2))
         {
            return 0;
         }
         _loc3_ = this.getLayer(ARM_LEFT_DOWN_LAYER);
         if(_loc3_.hitTestPoint(param1,param2))
         {
            return 0;
         }
         _loc3_ = this.getLayer(ARM_RIGHT_UP_LAYER);
         if(_loc3_.hitTestPoint(param1,param2))
         {
            return 0;
         }
         _loc3_ = this.getLayer(ARM_RIGHT_DOWN_LAYER);
         if(_loc3_.hitTestPoint(param1,param2))
         {
            return 0;
         }
         _loc3_ = this.getSkin(FOOT_LEFT_SKIN);
         if(_loc3_.hitTestPoint(param1,param2))
         {
            return 2;
         }
         _loc3_ = this.getSkin(FOOT_RIGHT_SKIN);
         if(_loc3_.hitTestPoint(param1,param2))
         {
            return 2;
         }
         _loc3_ = this.getLayer(LEG_LEFT_LAYER);
         if(_loc3_.hitTestPoint(param1,param2))
         {
            return 1;
         }
         _loc3_ = this.getLayer(LEG_RIGHT_LAYER);
         if(_loc3_.hitTestPoint(param1,param2))
         {
            return 1;
         }
         _loc3_ = this.getLayer(TRUNK_LAYER);
         var _loc4_:DisplayObject = null;
         var _loc5_:int = 0;
         while(_loc5_ < _loc3_.numChildren)
         {
            _loc4_ = _loc3_.getChildAt(_loc5_);
            if(_loc4_.name.indexOf("ikNode_") != 0)
            {
               if(_loc4_.hitTestPoint(param1,param2))
               {
                  return 0;
               }
            }
            _loc5_++;
         }
         return -1;
      }
   }
}


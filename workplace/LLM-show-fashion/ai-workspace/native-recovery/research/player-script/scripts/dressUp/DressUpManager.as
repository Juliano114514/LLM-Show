package dressUp
{
   import com.tencent.qqshow.bone.IEditorEngineAPI;
   import com.tencent.qqshow.bone.IFaceItemFinder;
   import data.BoneString;
   import data.ClothesData;
   import face.MakeUpColorFace;
   import flash.display.DisplayObject;
   import flash.display.DisplayObjectContainer;
   import flash.display.Sprite;
   import flash.utils.Dictionary;
   import flash.utils.setTimeout;
   import misc.Utils;
   import nudeModel.SkinManager;
   
   public class DressUpManager implements IFaceItemFinder
   {
      
      internal static var _api:IEditorEngineAPI;
      
      internal static var _hilightBody:Boolean;
      
      private var _dressUpView:DressUpView;
      
      private var _dressUpModel:DressUpModel;
      
      public function DressUpManager(param1:IEditorEngineAPI, param2:SkinManager)
      {
         super();
         this._dressUpModel = new DressUpModel();
         this._dressUpView = new DressUpView(this._dressUpModel,param2);
         _api = param1;
         _hilightBody = false;
      }
      
      public function exportClothes() : String
      {
         var _loc1_:String = "";
         var _loc2_:Dictionary = this._dressUpModel.nowClothesData;
         var _loc3_:String = null;
         var _loc4_:ClothesData = null;
         for(_loc3_ in _loc2_)
         {
            _loc4_ = _loc2_[_loc3_] as ClothesData;
            if(_loc3_ != DressUpModel.BACK_HAIR)
            {
               _loc1_ += BoneString.SEP2 + _loc4_.toString();
            }
         }
         return _loc1_.slice(1);
      }
      
      public function takeOffNaked() : void
      {
         var _loc2_:String = null;
         var _loc1_:Dictionary = this._dressUpModel.nowClothesData;
         for(_loc2_ in _loc1_)
         {
            this._dressUpView.removeClothes(_loc1_[_loc2_] as ClothesData);
         }
         Utils.clearMap(_loc1_);
      }
      
      public function destroy() : void
      {
         this.takeOffNaked();
         this._dressUpModel = null;
         this._dressUpView.destroy();
         this._dressUpView = null;
      }
      
      public function updateClothesPos(param1:Boolean, param2:Boolean) : void
      {
         var prepare:Boolean = param1;
         var later:Boolean = param2;
         if(prepare == true && this._dressUpView != null)
         {
            this._dressUpView.recordPosition(false);
            this._dressUpView.cascadeShadow(true);
            return;
         }
         if(later == true)
         {
            setTimeout(function():void
            {
               if(_dressUpView != null)
               {
                  _dressUpView.updatePosition();
                  _dressUpView.notifyPosition();
               }
            },250);
         }
         else
         {
            this._dressUpView.updatePosition();
            this._dressUpView.notifyPosition();
         }
      }
      
      public function updateLayerDepth() : void
      {
         if(this._dressUpView != null)
         {
            this._dressUpView.updateLayer();
         }
      }
      
      public function changeClothes(param1:Array, param2:Boolean, param3:Boolean) : void
      {
         var _loc7_:ClothesData = null;
         var _loc8_:ClothesData = null;
         var _loc9_:ClothesData = null;
         var _loc4_:Dictionary = this._dressUpModel.nowClothesData;
         var _loc5_:String = null;
         var _loc6_:ClothesData = null;
         for each(_loc7_ in param1)
         {
            _loc5_ = _loc7_.clothesType;
            if(!(_loc5_ == DressUpModel.HAND_LEFT || _loc5_ == DressUpModel.HAND_RIGHT))
            {
               _loc6_ = _loc4_[_loc5_];
               if(param2 == true)
               {
                  if(_loc6_ != null && _loc7_.clothesID == _loc6_.clothesID)
                  {
                     continue;
                  }
                  this.removeClothes(_loc6_,_loc5_,_loc4_);
               }
               else
               {
                  if((_loc5_ == DressUpModel.CLOTHES_UP || _loc5_ == DressUpModel.CLOTHES_DOWN) && DressUpModel.testSuit(this._dressUpModel.nowClothesData))
                  {
                     _loc9_ = DressUpModel.getSuit(_loc5_,this._dressUpModel.nowClothesData);
                     if(_loc9_)
                     {
                        this.removeClothes(_loc9_,_loc9_.clothesType,_loc4_);
                     }
                     if(_loc6_ != null && _loc7_.clothesID == _loc6_.clothesID)
                     {
                        this.removeClothes(_loc6_,_loc5_,_loc4_);
                        break;
                     }
                  }
                  this.removeClothes(_loc6_,_loc5_,_loc4_);
                  if(_loc6_ != null && _loc7_.clothesID == _loc6_.clothesID)
                  {
                     continue;
                  }
               }
               this._dressUpView.dressUp(_loc7_);
               _loc4_[_loc5_] = _loc7_;
            }
         }
         for each(_loc8_ in param1)
         {
            this.tryOnGlove(_loc8_,param2,param3);
         }
      }
      
      private function tryOnGlove(param1:ClothesData, param2:Boolean, param3:Boolean) : void
      {
         var _loc5_:Dictionary = null;
         var _loc6_:ClothesData = null;
         var _loc4_:String = param1.originalType;
         if(_loc4_ == DressUpModel.HAND_LEFT || _loc4_ == DressUpModel.HAND_RIGHT)
         {
            _loc5_ = this._dressUpModel.nowClothesData;
            _loc6_ = _loc5_[_loc4_];
            if(param1.equals(_loc6_))
            {
               if(param2)
               {
                  return;
               }
               this.removeClothes(_loc6_,_loc4_,_loc5_);
               if(_loc4_ == DressUpModel.HAND_LEFT)
               {
                  param1.clothesID = param3 ? "20001377" : "20001374";
                  param1.content = this._dressUpView.getDefaultHandContent(param3,true);
                  if(this._dressUpView.dressUpDefaultHand(param1,"p5830") == true)
                  {
                     _loc5_[_loc4_] = param1;
                  }
               }
               else if(_loc4_ == DressUpModel.HAND_RIGHT)
               {
                  param1.clothesID = param3 ? "20001376" : "20001375";
                  param1.content = this._dressUpView.getDefaultHandContent(param3,false);
                  if(this._dressUpView.dressUpDefaultHand(param1,"p5630") == true)
                  {
                     _loc5_[_loc4_] = param1;
                  }
               }
            }
            else
            {
               this.removeClothes(_loc6_,_loc4_,_loc5_);
               this._dressUpView.dressUp(param1);
               _loc5_[_loc4_] = param1;
            }
         }
      }
      
      public function lockMouse(param1:Boolean) : void
      {
         if(this._dressUpView != null)
         {
            this._dressUpView.registerListeners(!param1);
         }
      }
      
      public function disableHighlightBody() : void
      {
         if(this._dressUpView != null)
         {
            this._dressUpView.registerListeners(false);
         }
         _hilightBody = false;
      }
      
      public function enableHighlightBody() : void
      {
         _hilightBody = true;
         if(this._dressUpView != null)
         {
            this._dressUpView.registerListeners(true);
         }
      }
      
      public function checkDefaultHands(param1:BoneString) : void
      {
         var _loc6_:ClothesData = null;
         if(param1 == null)
         {
            return;
         }
         var _loc2_:Array = param1.clothes;
         var _loc3_:int = 0;
         var _loc4_:int = parseInt(DressUpModel.HAND_LEFT);
         var _loc5_:int = parseInt(DressUpModel.HAND_RIGHT);
         for each(_loc6_ in _loc2_)
         {
            if(_loc6_.originalType == DressUpModel.HAND_LEFT)
            {
               _loc3_ += _loc4_;
            }
            else if(_loc6_.originalType == DressUpModel.HAND_RIGHT)
            {
               _loc3_ += _loc5_;
            }
         }
         if(_loc3_ == _loc5_ + _loc4_)
         {
            return;
         }
         if(_loc3_ == _loc4_)
         {
            _loc2_.push(new ClothesData(param1.sexType ? "20001377" : "20001374",DressUpModel.HAND_LEFT));
         }
         else if(_loc3_ == _loc5_)
         {
            _loc2_.push(new ClothesData(param1.sexType ? "20001376" : "20001375",DressUpModel.HAND_RIGHT));
         }
         else
         {
            _loc2_.push(new ClothesData(param1.sexType ? "20001377" : "20001374",DressUpModel.HAND_LEFT));
            _loc2_.push(new ClothesData(param1.sexType ? "20001376" : "20001375",DressUpModel.HAND_RIGHT));
         }
      }
      
      public function checkDefaultHandsPose(param1:String, param2:Boolean) : String
      {
         var _loc6_:Array = null;
         var _loc7_:int = 0;
         var _loc3_:Array = param1.split("|");
         var _loc4_:Boolean = false;
         var _loc5_:Boolean = false;
         if(_loc3_.length > 2)
         {
            _loc6_ = (_loc3_[2] as String).split("_");
            _loc7_ = 0;
            while(_loc7_ < _loc6_.length)
            {
               if(_loc6_[_loc7_] == DressUpModel.HAND_LEFT)
               {
                  _loc4_ = true;
               }
               else if(_loc6_[_loc7_] == DressUpModel.HAND_RIGHT)
               {
                  _loc5_ = true;
               }
               _loc7_++;
            }
         }
         if(!_loc4_ && !_loc5_)
         {
            param1 = param1 + "|" + (param2 ? "20001377" : "20001374") + "_" + DressUpModel.HAND_LEFT + "_";
            param1 = param1 + (param2 ? "20001376" : "20001375") + "_" + DressUpModel.HAND_RIGHT;
         }
         else if(!_loc5_)
         {
            param1 = param1 + "_" + (param2 ? "20001376" : "20001375") + "_" + DressUpModel.HAND_RIGHT;
         }
         else if(!_loc4_)
         {
            param1 = param1 + "_" + (param2 ? "20001377" : "20001374") + "_" + DressUpModel.HAND_LEFT;
         }
         return param1;
      }
      
      public function getFaceItemByType(param1:int) : Array
      {
         var _loc2_:Array = new Array();
         var _loc3_:DisplayObjectContainer = null;
         if(this.faceContainer.numChildren > 0)
         {
            _loc3_ = this.faceContainer.getChildAt(0) as DisplayObjectContainer;
            if(_loc3_ == null)
            {
               return _loc2_;
            }
            var _loc4_:DisplayObject = null;
            var _loc5_:int = 0;
            while(_loc5_ < _loc3_.numChildren)
            {
               _loc4_ = _loc3_.getChildAt(_loc5_) as DisplayObject;
               if(_loc4_ != null)
               {
                  if(_loc4_.name.indexOf("_" + param1) != -1)
                  {
                     _loc2_.push(_loc4_);
                  }
                  if(param1 == MakeUpColorFace.EYE || param1 == MakeUpColorFace.EYEBROWS)
                  {
                     if(_loc4_.name.indexOf("_" + (param1 + 1)) != -1)
                     {
                        _loc2_.push(_loc4_);
                     }
                  }
               }
               _loc5_++;
            }
            if(param1 == MakeUpColorFace.HAIR)
            {
               _loc3_ = this.backHairContainer.getChildAt(0) as DisplayObjectContainer;
               if(_loc3_ == null)
               {
                  return _loc2_;
               }
               _loc5_ = 0;
               while(_loc5_ < _loc3_.numChildren)
               {
                  _loc4_ = _loc3_.getChildAt(_loc5_) as DisplayObject;
                  if(_loc4_ != null)
                  {
                     if(_loc4_.name.indexOf("_" + MakeUpColorFace.BACK_HAIR) != -1)
                     {
                        _loc2_.push(_loc4_);
                     }
                  }
                  _loc5_++;
               }
            }
            return _loc2_;
         }
         return _loc2_;
      }
      
      private function removeClothes(param1:ClothesData, param2:String, param3:Dictionary) : void
      {
         if(param1)
         {
            param3[param1.clothesType] = null;
            delete param3[param1.clothesType];
            this._dressUpView.removeClothes(param1);
         }
      }
      
      public function get faceContainer() : Sprite
      {
         return this._dressUpView._faceContainer;
      }
      
      public function get backHairContainer() : Sprite
      {
         return this._dressUpView._backHairContainer;
      }
      
      public function get handStr() : String
      {
         var _loc1_:String = "";
         var _loc2_:Dictionary = this._dressUpModel.nowClothesData;
         var _loc3_:String = null;
         var _loc4_:ClothesData = null;
         for(_loc3_ in _loc2_)
         {
            _loc4_ = _loc2_[_loc3_] as ClothesData;
            if(_loc3_ == DressUpModel.HAND_LEFT || _loc3_ == DressUpModel.HAND_RIGHT)
            {
               _loc1_ += BoneString.SEP2 + _loc4_.toString();
            }
         }
         return BoneString.SEP1 + _loc1_.slice(1);
      }
   }
}

